import { nextIndex, prevIndex } from "@zag-js/utils/array"
import { isNode } from "@zag-js/dom-query"
import {
  getConvexHull,
  getRectCorners,
  getSafeAreaPolygon,
  isPointInPolygon,
  type Point,
} from "@zag-js/dom-query/safe-area"
import type { Direction, Orientation } from "@zag-js/types"
import type { PositioningOptions } from "@zag-js/popper"
import type { Placement, ViewportProps } from "./navigation-menu.types"

/** Moves between elements with the arrow keys, Home and End */
interface NavigateOptions {
  key?: string
  orientation?: "both" | "vertical" | "horizontal"
  loop?: boolean
  dir?: "ltr" | "rtl"
}

export function navigate<T extends HTMLElement>(
  items: T[],
  current: T | null,
  options: NavigateOptions = {},
): T | null {
  if (!current) return null

  const { orientation = "both", loop = true, dir = "ltr", key } = options

  if (!items.length || !key) return null
  const isVertical = key === "ArrowUp" || key === "ArrowDown"
  const isHorizontal = key === "ArrowLeft" || key === "ArrowRight"

  if (!isVertical && !isHorizontal && key !== "Home" && key !== "End") return null
  if ((orientation === "vertical" && isHorizontal) || (orientation === "horizontal" && isVertical)) return null

  if (key === "Home") return items[0] || null
  if (key === "End") return items[items.length - 1] || null

  const idx = items.indexOf(current)
  if (idx === -1) return null

  // down, and the reading direction, go forward
  const isForward = isVertical ? key === "ArrowDown" : dir === "ltr" ? key === "ArrowRight" : key === "ArrowLeft"

  const nextIdx = isForward ? nextIndex(items, idx, { loop }) : prevIndex(items, idx, { loop })
  return items[nextIdx] || null
}

interface ViewportPlacementOptions {
  placement: Placement | undefined
  orientation: Orientation
  dir: Direction | undefined
  align: ViewportProps["align"]
}

/** Below the trigger in a horizontal menu, on its inline-end side in a vertical one */
export function getViewportPlacement(options: ViewportPlacementOptions): Placement {
  const { placement, orientation, dir, align } = options
  if (placement) return placement
  const side = orientation === "horizontal" ? "bottom" : dir === "rtl" ? "left" : "right"
  return align && align !== "center" ? `${side}-${align}` : side
}

/** Where the pointer left the open trigger, and where it was at the last check */
export interface ViewportPath {
  exitPoint: Point
  lastPoint: Point
}

/** A move mostly along the list heads for the next trigger, not the viewport */
/** A key that changes only when positioning options do; skips elements, which may hold circular framework props */
export function getPositioningKey(options: PositioningOptions | undefined) {
  return JSON.stringify(options ?? {}, (_key, value) => (isNode(value) ? undefined : value))
}

export function isAlongList(from: Point | null, to: Point, orientation: Orientation) {
  if (!from) return false
  const dx = Math.abs(to[0] - from[0])
  const dy = Math.abs(to[1] - from[1])
  return orientation === "horizontal" ? dx > dy * 3 : dy > dx * 3
}

/** Whether the point is in the corridor from the exit point to the viewport, and still closing in on it */
export function isInSafeArea(path: ViewportPath, point: Point, rect: DOMRect, orientation: Orientation) {
  const axis = orientation === "horizontal" ? 1 : 0
  const [start, end] = axis === 1 ? [rect.top, rect.bottom] : [rect.left, rect.right]
  const near = start >= path.exitPoint[axis] ? start : end
  const closingIn = Math.abs(near - point[axis]) <= Math.abs(near - path.lastPoint[axis]) + 1
  if (!closingIn) return false

  const polygon = getSafeAreaPolygon({
    exitPoint: path.exitPoint,
    contentRect: [rect.x, rect.y, rect.width, rect.height],
  })
  return isPointInPolygon(polygon, point)
}

/** Whether the point is on the trigger, the viewport, or anywhere between them */
export function isInBridge(triggerRect: DOMRect, panelRect: DOMRect, point: Point) {
  const trigger = getRectCorners([triggerRect.x, triggerRect.y, triggerRect.width, triggerRect.height], 4)
  const panel = getRectCorners([panelRect.x, panelRect.y, panelRect.width, panelRect.height], 4)
  return isPointInPolygon(getConvexHull(trigger.concat(panel)), point)
}
