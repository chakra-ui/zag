import { addGlobalEvent, getEventTarget } from "../event"
import { getDocument, getWindow } from "../node"
import { AnimationFrame, raf } from "../raf"
import { Timeout } from "../timeout"
import {
  containsPoint,
  getConvexHull,
  getRectPolygon,
  isPointInPolygon,
  type Point,
  type RectInit,
} from "@zag-js/utils/geometry"
import type { SafeAreaInput, SafeAreaOptions, SafeAreaPhase } from "./types"

/**
 * Tracks whether the pointer is still headed for an open overlay, so it survives the trip from trigger to
 * content. Calls `onLeave` and `onEnter` on edges only. Anything uncertain departs, so it fails by closing.
 */
export function trackSafeArea(options: SafeAreaOptions): VoidFunction {
  const {
    getTriggerEl,
    getContentEl,
    padding = 8,
    travelTimeout,
    openedByPointer,
    isTargetInside,
    onEnter,
    onLeave,
    defer,
  } = options

  const cleanups: (VoidFunction | undefined)[] = []

  const setup = () => {
    const triggerEl = getTriggerEl()
    if (!triggerEl) return

    const win = getWindow(triggerEl)
    const doc = getDocument(triggerEl)
    const frame = AnimationFrame.create()
    const timer = Timeout.create()

    /* -----------------------------------------------------------------------------
     * State
     * -----------------------------------------------------------------------------*/

    const state = {
      phase: (openedByPointer?.() ? "inside" : "unengaged") as SafeAreaPhase,
      // last point on the trigger or content; the corridor fans out from it
      exitPoint: null as Point | null,
    }

    /* -----------------------------------------------------------------------------
     * Transitions: every input goes through here
     * -----------------------------------------------------------------------------*/

    function send(input: SafeAreaInput) {
      switch (input.type) {
        case "MOVE": {
          const region = getRegion(input.point, input.target)
          if (region === "inside") {
            state.exitPoint = input.point
            return setPhase("inside")
          }
          if (state.phase === "unengaged") return
          if (region === "corridor") {
            if (state.phase !== "traversing") setPhase("traversing")
            return
          }
          return setPhase("departed")
        }

        case "LEAVE":
          if (state.phase === "unengaged") return
          return setPhase("departed")

        case "TIMEOUT":
          if (state.phase !== "traversing") return
          return setPhase("departed")
      }
    }

    /* -----------------------------------------------------------------------------
     * Steps
     * -----------------------------------------------------------------------------*/

    function setPhase(next: SafeAreaPhase) {
      const prev = state.phase
      if (next === prev) return
      state.phase = next

      if (prev === "traversing") timer.cancel()
      if (next === "traversing" && travelTimeout != null)
        timer.start(travelTimeout, () => send({ type: "TIMEOUT" }), win)

      if (next === "departed") onLeave?.()
      else if (prev === "departed") onEnter?.()
    }

    // live, not cached: the content may still be animating into place
    function getRect(el: Element | null | undefined): RectInit | null {
      if (!el?.isConnected) return null
      const { x, y, width, height } = el.getBoundingClientRect()
      const rect = { x, y, width, height }
      return isMeasuredRect(rect) ? rect : null
    }

    function getRegion(point: Point, target: EventTarget | null): "inside" | "corridor" | "outside" {
      const triggerRect = getRect(getTriggerEl())
      const contentRect = getRect(getContentEl())
      if (!triggerRect || !contentRect) return "outside"

      if (containsPoint(triggerRect, point, padding)) return "inside"
      if (containsPoint(contentRect, point, padding) || isTargetInside?.(target)) return "inside"
      if (!state.exitPoint) return "outside"

      const corridor = getSafeAreaPolygon({ exitPoint: state.exitPoint, contentRect, padding })
      return isPointInPolygon(corridor, point) ? "corridor" : "outside"
    }

    /* -----------------------------------------------------------------------------
     * Listeners: they only turn DOM events into inputs
     * -----------------------------------------------------------------------------*/

    let pending: { point: Point; target: EventTarget | null } | null = null

    cleanups.push(
      addGlobalEvent<PointerEvent>(
        win,
        "pointermove",
        (event) => {
          if (event.pointerType === "touch") return
          // one geometry read per frame; the latest position wins
          pending = { point: { x: event.clientX, y: event.clientY }, target: getEventTarget(event) }
          frame.request(() => {
            if (pending) send({ type: "MOVE", ...pending })
          }, win)
        },
        { passive: true },
      ),
      addGlobalEvent(doc.documentElement, "pointerleave", () => send({ type: "LEAVE" })),
      frame.cleanup,
      timer.cancel,
    )
  }

  cleanups.push(defer ? raf(setup, getWindow(getTriggerEl())) : (setup(), undefined))

  return () => {
    cleanups.forEach((fn) => fn?.())
  }
}

/* -----------------------------------------------------------------------------
 * Geometry
 * -----------------------------------------------------------------------------*/

/** Hidden or unmeasured elements report `0,0,0,0`, which would anchor the hull at the viewport origin. */
export function isMeasuredRect(rect: RectInit | null | undefined): rect is RectInit {
  if (!rect) return false
  const { x, y, width, height } = rect
  if (![x, y, width, height].every(Number.isFinite)) return false
  return width > 0 && height > 0
}

export interface SafeAreaPolygonOptions {
  /** Where the pointer left the element it was on. */
  exitPoint: Point
  contentRect: RectInit | null | undefined
  /**
   * Absorbs sub-pixel jitter and the gap between elements.
   * @default 8
   */
  padding?: number | undefined
}

/**
 * The corridor the pointer may travel through without the overlay closing.
 * A wedge from the exit point, since hulling the whole trigger flares sideways over its siblings.
 */
export function getSafeAreaPolygon(options: SafeAreaPolygonOptions): Point[] {
  const { exitPoint, contentRect, padding = 8 } = options

  if (!isMeasuredRect(contentRect)) return []

  const base = getRectPolygon({ ...exitPoint, width: 0, height: 0 }, padding)
  return getConvexHull(base.concat(getRectPolygon(contentRect, padding)))
}
