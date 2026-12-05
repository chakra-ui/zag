import type { Point, RectInit } from "../geometry/types"
import { hasEdge, type HandlePlacement } from "./handle"
import { arrowDelta, resizeKeyDelta } from "./keyboard"
import { moveBox, resizeBox, type ResizeOptions } from "./resize"

/** The limits a move or resize keeps to. A move reads only `boundary` and `gridSize`. */
export interface BoxRules extends ResizeOptions {}

export type BoxEditOptions =
  | { type: "move"; box: RectInit; point: Point }
  | { type: "resize"; box: RectInit; handle: HandlePlacement; point: Point }

export interface BoxEdit {
  type: "move" | "resize"
  /** The box when the edit started, to restore on cancel */
  box: RectInit
  /** The box for the pointer at `point` */
  update(point: Point, rules?: BoxRules): RectInit
}

/** Starts a pointer edit. Each update applies the pointer's total travel to the starting box. */
export function createBoxEdit(options: BoxEditOptions): BoxEdit {
  const { box, point: start } = options
  const travel = (point: Point) => ({ x: point.x - start.x, y: point.y - start.y })

  if (options.type === "move") {
    return { type: "move", box, update: (point, rules) => moveBox(box, travel(point), rules) }
  }

  const { handle } = options
  return { type: "resize", box, update: (point, rules) => resizeBox(box, travel(point), handle, rules) }
}

export interface BoxStepOptions {
  type: "move" | "resize"
  /** The key pressed: an arrow, or `Home` and `End` on a resize handle */
  key: string
  /** How far an arrow moves, already scaled for Shift and the grid */
  step: number
  /** The handle a resize moves */
  handle?: HandlePlacement | undefined
}

/**
 * The box after a key press. Arrows move or resize by `step`; on a resize handle, `Home` and `End` reach the smallest and
 * largest size. Other keys leave the box as it is.
 */
export function stepBox(box: RectInit, options: BoxStepOptions, rules: BoxRules = {}): RectInit {
  const { type, key, step, handle = "se" } = options

  if (type === "move") return moveBox(box, arrowDelta(key, step), rules)

  if (key === "Home" || key === "End") {
    const next = resizeBox(box, extremeDelta(handle, key === "End"), handle, rules)
    // no maximum and no boundary: there's no largest size to reach
    return isFiniteBox(next) ? next : box
  }

  return resizeBox(box, resizeKeyDelta(key, handle, step), handle, rules)
}

// an unbounded push on the handle's edges, outward to grow or inward to shrink, for the limits to stop
function extremeDelta(handle: HandlePlacement, grow: boolean): Point {
  const sign = grow ? 1 : -1
  const x = hasEdge(handle, "e") ? sign : hasEdge(handle, "w") ? -sign : 0
  const y = hasEdge(handle, "s") ? sign : hasEdge(handle, "n") ? -sign : 0
  return { x: x ? x * Infinity : 0, y: y ? y * Infinity : 0 }
}

const isFiniteBox = (box: RectInit) =>
  Number.isFinite(box.x) && Number.isFinite(box.y) && Number.isFinite(box.width) && Number.isFinite(box.height)
