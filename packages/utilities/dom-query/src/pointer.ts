import type { ActivationDirection, Orientation, PopupActivationDirection } from "@zag-js/types"
import { clampPercent } from "@zag-js/utils/number"
import { isAndroid, isMac } from "./platform"
import type { AnyPointerEvent, Point } from "./types"

export function isVirtualClick(e: MouseEvent | PointerEvent): boolean {
  // Firefox gives virtual clicks an empty `pointerType`
  if ((e as PointerEvent).pointerType === "" && (e as any).isTrusted) return true
  if (isAndroid() && (e as PointerEvent).pointerType) {
    return e.type === "click" && (e as MouseEvent).buttons === 1
  }
  return e.detail === 0 && !(e as PointerEvent).pointerType
}

export const isLeftClick = (e: Pick<MouseEvent, "button">) => e.button === 0

export const isContextMenuEvent = (e: Pick<MouseEvent, "button" | "ctrlKey" | "metaKey">) => {
  return e.button === 2 || (isMac() && e.ctrlKey && e.button === 0)
}

export const isTouchEvent = (event: AnyPointerEvent): event is TouchEvent =>
  "touches" in event && event.touches.length > 0

export function getEventPoint(event: any, type: "page" | "client" = "client"): { x: number; y: number } {
  const point = isTouchEvent(event) ? event.touches[0] || event.changedTouches[0] : event
  return { x: point[`${type}X`], y: point[`${type}Y`] }
}

export interface PercentValueOptions {
  inverted?: boolean | { x?: boolean | undefined; y?: boolean | undefined } | undefined
  dir?: "ltr" | "rtl" | undefined
  orientation?: "vertical" | "horizontal" | undefined
}

export function getRelativePoint(point: Point, element: HTMLElement) {
  const { left, top, width, height } = element.getBoundingClientRect()
  const offset = { x: point.x - left, y: point.y - top }
  const percent = { x: clampPercent(offset.x / width), y: clampPercent(offset.y / height) }
  function getPercentValue(options: PercentValueOptions = {}) {
    const { dir = "ltr", orientation = "horizontal", inverted } = options
    const invertX = typeof inverted === "object" ? inverted.x : inverted
    const invertY = typeof inverted === "object" ? inverted.y : inverted
    if (orientation === "horizontal") {
      return dir === "rtl" || invertX ? 1 - percent.x : percent.x
    }
    return invertY ? 1 - percent.y : percent.y
  }
  return { offset, percent, getPercentValue }
}

export function getScale(element: HTMLElement): { x: number; y: number } {
  const rect = element.getBoundingClientRect()
  const offsetWidth = element.offsetWidth
  const offsetHeight = element.offsetHeight

  // rounding tells a real transform from subpixel rendering
  const hasTransform = Math.round(rect.width) !== offsetWidth || Math.round(rect.height) !== offsetHeight

  let x = hasTransform ? Math.round(rect.width) / offsetWidth : 1
  let y = hasTransform ? Math.round(rect.height) / offsetHeight : 1

  if (!x || !Number.isFinite(x)) x = 1
  if (!y || !Number.isFinite(y)) y = 1

  return { x, y }
}

export interface RelativeDirectionOptions {
  /** When omitted, the axis with the larger movement wins */
  orientation?: Orientation | undefined
}

export function getRelativeDirection(
  fromEl: Element | null | undefined,
  toEl: Element | null | undefined,
  options: RelativeDirectionOptions = {},
): ActivationDirection {
  if (!fromEl || !toEl || fromEl === toEl) return "none"

  const fromRect = fromEl.getBoundingClientRect()
  const toRect = toEl.getBoundingClientRect()
  const dx = toRect.left - fromRect.left
  const dy = toRect.top - fromRect.top

  const { orientation = Math.abs(dx) >= Math.abs(dy) ? "horizontal" : "vertical" } = options

  if (orientation === "horizontal") {
    if (dx === 0) return "none"
    return dx > 0 ? "right" : "left"
  }

  if (dy === 0) return "none"
  return dy > 0 ? "down" : "up"
}

const POPUP_DIRECTION_TOLERANCE = 5

/** Compares element centers on both axes, e.g. `"right"` or `"left down"` */
export function getPopupActivationDirection(
  fromEl: Element | null | undefined,
  toEl: Element | null | undefined,
): PopupActivationDirection | null {
  if (!fromEl || !toEl || fromEl === toEl) return null

  const from = getCenter(fromEl)
  const to = getCenter(toEl)
  const dx = to.x - from.x
  const dy = to.y - from.y

  const horizontal = dx > POPUP_DIRECTION_TOLERANCE ? "right" : dx < -POPUP_DIRECTION_TOLERANCE ? "left" : null
  const vertical = dy > POPUP_DIRECTION_TOLERANCE ? "down" : dy < -POPUP_DIRECTION_TOLERANCE ? "up" : null

  if (horizontal && vertical) return `${horizontal} ${vertical}`
  return horizontal ?? vertical
}

function getCenter(el: Element) {
  const rect = el.getBoundingClientRect()
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}
