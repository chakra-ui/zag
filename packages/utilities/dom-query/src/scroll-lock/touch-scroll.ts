import { getComputedStyle } from "../computed-style"
import { addDomEvent, getEventTarget } from "../event"
import { contains, isHTMLElement, isRootElement } from "../node"
import { canScrollAxis } from "../scroll/overflow"
import { setStyle } from "../set"
import { hasSelectionWithin } from "../text-selection"

type Axis = "x" | "y"

// `selecting`: dragging a text selection or its handles, which is never cancelled
type TouchPhase = "idle" | "tracking" | "selecting"

type TouchInput = { type: "START"; event: TouchEvent } | { type: "MOVE"; event: TouchEvent }

function isRangeInput(el: HTMLElement) {
  return el.localName === "input" && (el as HTMLInputElement).type === "range"
}

function isScrollContainer(el: HTMLElement) {
  return canScrollAxis(el, "x") || canScrollAxis(el, "y")
}

// positive delta = finger moves down/right
function canScrollToward(el: HTMLElement, axis: Axis, delta: number): boolean {
  if (!canScrollAxis(el, axis)) return false

  if (axis === "y") {
    const max = el.scrollHeight - el.clientHeight
    if (max < 1) return false
    return delta > 0 ? el.scrollTop > 0 : Math.ceil(el.scrollTop) < max
  }

  const max = el.scrollWidth - el.clientWidth
  if (max < 1) return false
  // RTL scrollLeft runs from 0 down to -max
  const rtl = getComputedStyle(el).direction === "rtl"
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
  /* -----------------------------------------------------------------------------
   * State
   * -----------------------------------------------------------------------------*/

  const state = {
    phase: "idle" as TouchPhase,
    id: -1,
    x: 0,
    y: 0,
    axis: undefined as Axis | undefined,
    restoreContain: [] as VoidFunction[],
  }

  /* -----------------------------------------------------------------------------
   * Transitions: every input goes through here
   * -----------------------------------------------------------------------------*/

  function send(input: TouchInput) {
    switch (input.type) {
      case "START": {
        const { event } = input
        const touch = event.touches[0]
        // a second finger ends tracking but keeps the containment of the scroll in progress
        if (event.touches.length !== 1 || !touch) {
          state.phase = "idle"
          return
        }
        begin(touch, event)
        return
      }

      case "MOVE": {
        const { event } = input
        if (state.phase !== "tracking" || event.touches.length > 1 || !event.cancelable) return
        const touch = event.touches[0]
        if (!touch || touch.identifier !== state.id) return
        return move(touch, event)
      }
    }
  }

  /* -----------------------------------------------------------------------------
   * Steps
   * -----------------------------------------------------------------------------*/

  function begin(touch: Touch, event: TouchEvent) {
    state.phase = isSelectingText(doc, getEventTarget(event)) ? "selecting" : "tracking"
    state.id = touch.identifier
    state.x = touch.clientX
    state.y = touch.clientY
    state.axis = undefined

    // native scrolls can't be cancelled; kept until the next touch so momentum stays contained
    releaseContain()
    for (const node of event.composedPath()) {
      if (!isHTMLElement(node) || isRootElement(node) || !isScrollContainer(node)) continue
      state.restoreContain.push(setStyle(node, { overscrollBehavior: "contain" }))
    }
  }

  function move(touch: Touch, event: TouchEvent) {
    const dx = touch.clientX - state.x
    const dy = touch.clientY - state.y
    // subpixel jitter on a tap; cancelling it drops the click
    if (Math.hypot(dx, dy) <= 0.01) return

    state.x = touch.clientX
    state.y = touch.clientY
    // iOS scrolls one axis per gesture, chosen by the first move
    state.axis ??= Math.abs(dx) > Math.abs(dy) ? "x" : "y"

    const delta = state.axis === "x" ? dx : dy
    if (delta === 0 || canGestureScroll(event.composedPath(), state.axis, delta)) return
    event.preventDefault()
  }

  function releaseContain() {
    state.restoreContain.forEach((fn) => fn())
    state.restoreContain = []
  }

  /* -----------------------------------------------------------------------------
   * Listeners: they only turn DOM events into inputs
   * -----------------------------------------------------------------------------*/

  const cleanups = [
    addDomEvent(doc, "touchstart", (event) => send({ type: "START", event }), { passive: true, capture: true }),
    addDomEvent(doc, "touchmove", (event) => send({ type: "MOVE", event }), { passive: false, capture: true }),
  ]

  return () => {
    cleanups.forEach((fn) => fn())
    releaseContain()
  }
}
