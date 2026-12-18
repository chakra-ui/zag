import { isHTMLElement } from "../node"
import type { SwipeDirection } from "../swipe/types"
import { canScrollAxis } from "./overflow"
import { isScrollOriginAtEnd } from "./scroll-origin"

type Axis = "x" | "y"

// A scroller can rest a fraction of a pixel from its origin
const ORIGIN_SLACK = 0.5
// Sizes are rounded, so at fractional zoom the far edge can stop just under 2px short of the range
const FAR_EDGE_SLACK = 1
// Rounding often leaves a block a pixel taller than its box, which isn't content to scroll
const MIN_VERTICAL_OVERFLOW = 1

/**
 * Whether content between `target` and `container` can still scroll when a finger moves toward `direction`:
 * a finger moving down scrolls content back toward its top
 */
export function canScrollWithFinger(target: EventTarget | null, container: Element, direction: SwipeDirection) {
  if (!isHTMLElement(target)) return false
  const axis: Axis = direction === "up" || direction === "down" ? "y" : "x"
  const towardLowerOffset = direction === "down" || direction === "right"

  for (let el: HTMLElement | null = target; el; el = el.parentElement) {
    if (canScrollToward(el, axis, towardLowerOffset)) return true
    if (el === container || el === el.ownerDocument.documentElement) break
  }

  return false
}

function canScrollToward(el: HTMLElement, axis: Axis, towardLowerOffset: boolean) {
  if (!canScrollAxis(el, axis)) return false

  const range = axis === "x" ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight
  if (range <= (axis === "y" ? MIN_VERTICAL_OVERFLOW : 0)) return false

  // Offsets run from 0 at the origin to the range at the far edge, negated when the origin is at the end
  const originAtEnd = isScrollOriginAtEnd(el, axis)
  const offset = Math.abs(axis === "x" ? el.scrollLeft : el.scrollTop)
  const towardFarEdge = towardLowerOffset === originAtEnd

  if (!towardFarEdge) return offset > ORIGIN_SLACK
  // The origin is never the far edge, even with a single pixel of overflow
  return offset === 0 || range - Math.ceil(offset) > FAR_EDGE_SLACK
}
