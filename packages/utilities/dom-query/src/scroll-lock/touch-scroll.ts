import { getComputedStyle } from "../computed-style"
import { addDomEvent, getEventTarget } from "../event"
import { contains, isHTMLElement, isRootElement } from "../node"
import { setStyle } from "../set"
import { hasSelectionWithin } from "../text-selection"

type Axis = "x" | "y"

interface Gesture {
  id: number
  x: number
  y: number
  axis?: Axis | undefined
  selecting: boolean
}

function isRangeInput(el: HTMLElement) {
  return el.localName === "input" && (el as HTMLInputElement).type === "range"
}

function isScrollContainer(el: HTMLElement) {
  const { overflowX, overflowY } = getComputedStyle(el)
  return /auto|scroll|overlay/.test(overflowX + overflowY)
}

// positive delta = finger moves down/right
function canScrollToward(el: HTMLElement, axis: Axis, delta: number): boolean {
  const style = getComputedStyle(el)
  if (!/auto|scroll|overlay/.test(axis === "x" ? style.overflowX : style.overflowY)) return false

  if (axis === "y") {
    const max = el.scrollHeight - el.clientHeight
    if (max < 1) return false
    return delta > 0 ? el.scrollTop > 0 : Math.ceil(el.scrollTop) < max
  }

  const max = el.scrollWidth - el.clientWidth
  if (max < 1) return false
  // RTL scrollLeft runs from 0 down to -max
  const rtl = style.direction === "rtl"
  const left = rtl ? el.scrollLeft + max : el.scrollLeft
  return delta > 0 ? left > 0 : Math.ceil(left) < max
}

function canGestureScroll(path: EventTarget[], axis: Axis, delta: number): boolean {
  for (const node of path) {
    if (!isHTMLElement(node) || isRootElement(node)) continue
    if (isRangeInput(node)) return true
    if (canScrollToward(node, axis, delta)) return true
  }
  return false
}

function isSelectingText(doc: Document, target: EventTarget | null): boolean {
  if (!isHTMLElement(target)) return false
  const active = doc.activeElement as HTMLInputElement | null
  if (active && contains(active, target) && typeof active.selectionStart === "number") {
    return active.selectionStart !== active.selectionEnd
  }
  return hasSelectionWithin(doc, target)
}

// iOS touch-scrolls past `overflow: hidden`: cancel moves nothing under the finger can absorb
export function preventTouchScroll(doc: Document): VoidFunction {
  let gesture: Gesture | undefined
  let restoreContain: VoidFunction[] = []

  const releaseContain = () => {
    restoreContain.forEach((fn) => fn())
    restoreContain = []
  }

  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0]
    if (event.touches.length !== 1 || !touch) {
      gesture = undefined
      return
    }

    gesture = {
      id: touch.identifier,
      x: touch.clientX,
      y: touch.clientY,
      selecting: isSelectingText(doc, getEventTarget(event)),
    }

    // native scrolls can't be cancelled; kept until the next touch so momentum stays contained
    releaseContain()
    for (const node of event.composedPath()) {
      if (!isHTMLElement(node) || isRootElement(node) || !isScrollContainer(node)) continue
      restoreContain.push(setStyle(node, { overscrollBehavior: "contain" }))
    }
  }

  const onTouchMove = (event: TouchEvent) => {
    if (event.touches.length > 1 || !event.cancelable) return
    const touch = event.touches[0]
    if (!touch || !gesture || touch.identifier !== gesture.id || gesture.selecting) return

    const dx = touch.clientX - gesture.x
    const dy = touch.clientY - gesture.y
    // subpixel jitter on a tap; cancelling it drops the click
    if (Math.hypot(dx, dy) <= 0.01) return

    gesture.x = touch.clientX
    gesture.y = touch.clientY
    // iOS scrolls one axis per gesture, chosen by the first move
    gesture.axis ??= Math.abs(dx) > Math.abs(dy) ? "x" : "y"

    const delta = gesture.axis === "x" ? dx : dy
    if (delta === 0 || canGestureScroll(event.composedPath(), gesture.axis, delta)) return
    event.preventDefault()
  }

  const cleanups = [
    addDomEvent(doc, "touchstart", onTouchStart, { passive: true, capture: true }),
    addDomEvent(doc, "touchmove", onTouchMove, { passive: false, capture: true }),
  ]

  return () => {
    cleanups.forEach((fn) => fn())
    releaseContain()
  }
}
