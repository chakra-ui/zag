import { addDomEvent, disableTextSelection, getEventPoint, getEventTarget } from "@zag-js/dom-query"
import type { Point } from "@zag-js/types"

// Sliding window used to average recent movement into release velocity.
const VELOCITY_WINDOW_MS = 100
// Ignore stale samples so release velocity reflects the final part of the gesture.
const MAX_RELEASE_VELOCITY_AGE_MS = 80
// Very short gestures should not produce a trusted release velocity.
const MIN_GESTURE_DURATION_MS = 50
// Require at least two samples before computing a release velocity.
const MIN_VELOCITY_SAMPLES = 2
// Compact the sample buffer after enough expired samples accumulate.
const SAMPLE_BUFFER_COMPACT_THRESHOLD = 8

// Pending mouse/pen drags need a minimum main-axis movement before they arm.
const DEFERRED_DRAG_MIN_MAIN_AXIS_PX = 6
// Main-axis movement must dominate cross-axis movement before deferred drag commits.
const DEFERRED_DRAG_MAIN_OVER_CROSS_RATIO = 1.35

interface VelocitySample {
  point: Point
  time: number
}

interface PendingSwipe {
  pointerId: number
  startPoint: Point
  cleanups: Array<() => void>
}

export type GestureAxis = "x" | "y"
export type PhysicalSwipeDirection = "up" | "down" | "left" | "right"
export type SwipePointerType = "mouse" | "pen" | "touch"

export interface SwipeMoveDetails {
  point: Point
  target: Element | null
  event: PointerEvent | TouchEvent
  pointerType: SwipePointerType
}

export interface SwipeEndDetails {
  point: Point
}

export interface SwipeStartDetails {
  point: Point
  target: Element | null
  event: PointerEvent | TouchEvent
  pointerType: SwipePointerType
}

export interface SwipeInterruptDetails {
  reason: "visibility-hidden" | "lost-pointer-capture"
  event: Event | Document
  target: Element | null
  pointerType: SwipePointerType | null
}

export interface SwipeTrackingOptions {
  getDoc: () => Document
  getSelectionTarget?: () => HTMLElement | null
  onStart?: (details: SwipeStartDetails) => void
  onMove: (details: SwipeMoveDetails) => void
  onEnd: (details: SwipeEndDetails) => void
  onCancel: () => void
  preventDefault?: (details: SwipeMoveDetails) => boolean
  cancelOnInterrupt?: (details: SwipeInterruptDetails) => boolean
}

export interface PendingSwipeOptions {
  getWin: () => Window
  pointerId: number
  startPoint: Point
  swipeDirection: PhysicalSwipeDirection
  onCommit: (point: Point) => void
  canCommit?: () => boolean
  onCancel?: () => void
}

export function isVerticalSwipeDirection(direction: PhysicalSwipeDirection): boolean {
  return direction === "down" || direction === "up"
}

export function isNegativeSwipeDirection(direction: PhysicalSwipeDirection): boolean {
  return direction === "up" || direction === "left"
}

export class SwipeSession {
  private startPoint: Point | null = null
  private startTarget: EventTarget | null = null
  private samples: VelocitySample[] = []
  private sampleStartIndex = 0
  private gestureStart: VelocitySample | null = null
  private pendingSwipe: PendingSwipe | null = null

  setStartPoint(point: Point, target: EventTarget | null = null) {
    this.startPoint = point
    this.startTarget = target
  }

  clearStartPoint() {
    this.startPoint = null
    this.startTarget = null
  }

  getStartPoint(): Point | null {
    return this.startPoint
  }

  getStartTarget(): EventTarget | null {
    return this.startTarget
  }

  getGestureAxis(direction: PhysicalSwipeDirection): GestureAxis {
    return direction === "left" || direction === "right" ? "x" : "y"
  }

  getGestureSign(direction: PhysicalSwipeDirection): number {
    return isNegativeSwipeDirection(direction) ? -1 : 1
  }

  private getAxisValue(point: Point, axis: GestureAxis): number {
    return point[axis]
  }

  getMainAxisDisplacement(point: Point, axis: GestureAxis, sign: number): number {
    if (!this.startPoint) return 0
    const startAxis = this.getAxisValue(this.startPoint, axis)
    const currentAxis = this.getAxisValue(point, axis)
    return (startAxis - currentAxis) * sign
  }

  getCrossAxisDisplacement(point: Point, axis: GestureAxis): number {
    if (!this.startPoint) return 0
    const crossAxis: GestureAxis = axis === "x" ? "y" : "x"
    const startAxis = this.getAxisValue(this.startPoint, crossAxis)
    const currentAxis = this.getAxisValue(point, crossAxis)
    return currentAxis - startAxis
  }

  track(point: Point) {
    const sample = { point, time: performance.now() }
    this.gestureStart ??= sample
    this.samples.push(sample)

    const cutoff = sample.time - VELOCITY_WINDOW_MS
    while (this.sampleStartIndex < this.samples.length && this.samples[this.sampleStartIndex].time < cutoff) {
      this.sampleStartIndex += 1
    }

    if (this.sampleStartIndex >= SAMPLE_BUFFER_COMPACT_THRESHOLD) {
      this.samples = this.samples.slice(this.sampleStartIndex)
      this.sampleStartIndex = 0
    }
  }

  private getVelocityBetween(
    from: VelocitySample,
    to: VelocitySample,
    direction: PhysicalSwipeDirection,
    minDuration = 0,
  ): number {
    const duration = Math.max(to.time - from.time, minDuration)
    if (duration <= 0) return 0
    const axis = this.getGestureAxis(direction)
    const delta =
      (this.getAxisValue(to.point, axis) - this.getAxisValue(from.point, axis)) * this.getGestureSign(direction)
    const velocity = (delta / duration) * 1000
    return Number.isFinite(velocity) ? velocity : 0
  }

  getReleaseVelocity(direction: PhysicalSwipeDirection): number {
    const newest = this.samples[this.samples.length - 1]
    if (!newest || !this.gestureStart) return 0

    const sampleCount = this.samples.length - this.sampleStartIndex
    const isFresh = performance.now() - newest.time <= MAX_RELEASE_VELOCITY_AGE_MS
    if (sampleCount >= MIN_VELOCITY_SAMPLES && isFresh) {
      return this.getVelocityBetween(this.samples[this.sampleStartIndex], newest, direction)
    }

    return this.getVelocityBetween(this.gestureStart, newest, direction, MIN_GESTURE_DURATION_MS)
  }

  clearVelocityTracking() {
    this.samples = []
    this.sampleStartIndex = 0
    this.gestureStart = null
  }

  clear() {
    this.cancelDeferredSwipe()
    this.clearStartPoint()
    this.clearVelocityTracking()
  }

  startDeferredSwipe(options: PendingSwipeOptions) {
    const { getWin, pointerId, startPoint, swipeDirection, onCommit, canCommit, onCancel } = options

    this.cancelDeferredSwipe()

    const win = getWin()
    const vertical = isVerticalSwipeDirection(swipeDirection)

    const onMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return

      const dx = event.clientX - startPoint.x
      const dy = event.clientY - startPoint.y
      const mainDelta = vertical ? dy : dx
      const crossDelta = vertical ? dx : dy
      const absMain = Math.abs(mainDelta)
      const absCross = Math.abs(crossDelta)

      if (absMain >= DEFERRED_DRAG_MIN_MAIN_AXIS_PX && absMain >= absCross * DEFERRED_DRAG_MAIN_OVER_CROSS_RATIO) {
        if (!canCommit || canCommit()) {
          onCommit(startPoint)
        }
        this.cancelDeferredSwipe()
      }
    }

    const onEnd = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      onCancel?.()
      this.cancelDeferredSwipe()
    }

    const cleanups = [
      addDomEvent(win, "pointermove", onMove, { capture: true }),
      addDomEvent(win, "pointerup", onEnd, { capture: true }),
      addDomEvent(win, "pointercancel", onEnd, { capture: true }),
      addDomEvent(win, "lostpointercapture", onEnd, { capture: true }),
    ]

    this.pendingSwipe = { pointerId, startPoint, cleanups }
  }

  cancelDeferredSwipe() {
    if (!this.pendingSwipe) return
    this.pendingSwipe.cleanups.forEach((cleanup) => cleanup())
    this.pendingSwipe = null
  }

  bind(options: SwipeTrackingOptions) {
    const { getDoc, getSelectionTarget, onStart, onMove, onEnd, onCancel, preventDefault, cancelOnInterrupt } = options

    const doc = getDoc()
    let usingTouchEvents = false
    let restoreSelection: (() => void) | undefined

    const trackPoint = (point: Point) => {
      this.track(point)
    }

    const startSelectionGuard = () => {
      restoreSelection ??= disableTextSelection({
        doc,
        target: getSelectionTarget?.(),
      })
    }

    const stopSelectionGuard = () => {
      restoreSelection?.()
      restoreSelection = undefined
    }

    // Moves are tracked while the drawer is open, but only a started swipe may block text selection
    const isSwiping = () => this.startPoint !== null

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === "touch" && usingTouchEvents) return
      const point = getEventPoint(event)
      const target = getEventTarget<Element>(event)
      if (isSwiping()) startSelectionGuard()
      trackPoint(point)
      onMove({
        point,
        target,
        event,
        pointerType: event.pointerType as SwipePointerType,
      })
    }

    function onPointerUp(event: PointerEvent) {
      if (event.pointerType === "touch" && usingTouchEvents) {
        usingTouchEvents = false
        return
      }
      stopSelectionGuard()
      onEnd({ point: getEventPoint(event) })
    }

    function onPointerCancel(event: PointerEvent) {
      if (event.pointerType === "touch" && usingTouchEvents) {
        usingTouchEvents = false
        return
      }
      stopSelectionGuard()
      onCancel()
    }

    function onTouchStartEvent(event: TouchEvent) {
      if (!event.touches[0]) return
      usingTouchEvents = true
      const point = getEventPoint(event)
      const target = getEventTarget<Element>(event)
      onStart?.({ point, target, event, pointerType: "touch" })
    }

    function onTouchMoveEvent(event: TouchEvent) {
      if (!event.touches[0]) return
      usingTouchEvents = true
      const point = getEventPoint(event)
      const target = getEventTarget<Element>(event)
      const details = { point, target, event, pointerType: "touch" as const }
      if (preventDefault?.(details) && event.cancelable) {
        event.preventDefault()
      }
      startSelectionGuard()
      trackPoint(point)
      onMove(details)
    }

    function onTouchEnd(event: TouchEvent) {
      if (event.touches.length !== 0) return
      stopSelectionGuard()
      onEnd({ point: getEventPoint(event) })
    }

    function onTouchCancel() {
      stopSelectionGuard()
      onCancel()
    }

    function onVisibilityChange() {
      if (doc.visibilityState !== "hidden") return
      const shouldCancel = cancelOnInterrupt?.({
        reason: "visibility-hidden",
        event: doc,
        target: null,
        pointerType: null,
      })
      if (shouldCancel === false) return
      stopSelectionGuard()
      onCancel()
    }

    function onLostPointerCapture(event: PointerEvent) {
      if (event.pointerType === "touch") return
      const target = getEventTarget<Element>(event)
      const shouldCancel = cancelOnInterrupt?.({
        reason: "lost-pointer-capture",
        event,
        target,
        pointerType: event.pointerType as SwipePointerType,
      })
      if (shouldCancel === false) return
      onCancel()
    }

    const cleanups = [
      addDomEvent(doc, "pointermove", onPointerMove),
      addDomEvent(doc, "pointerup", onPointerUp),
      addDomEvent(doc, "pointercancel", onPointerCancel),
      addDomEvent(doc, "touchstart", onTouchStartEvent, { capture: true, passive: false }),
      addDomEvent(doc, "touchmove", onTouchMoveEvent, { capture: true, passive: false }),
      addDomEvent(doc, "touchend", onTouchEnd, { capture: true }),
      addDomEvent(doc, "touchcancel", onTouchCancel, { capture: true }),
      addDomEvent(doc, "visibilitychange", onVisibilityChange),
      addDomEvent(doc, "lostpointercapture", onLostPointerCapture, true),
    ]

    return () => {
      stopSelectionGuard()
      cleanups.forEach((cleanup) => cleanup())
    }
  }
}
