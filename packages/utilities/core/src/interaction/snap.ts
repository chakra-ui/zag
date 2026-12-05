import type { Point, RectInit } from "../geometry/types"
import { hasEdge, type HandlePlacement } from "./handle"

/* -----------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------*/

type Axis = "x" | "y"

/** Lines that aren't the edge of a box, like a ruler guide or the canvas center */
export interface SnapLines {
  /** Vertical lines, by their x */
  x?: number[] | undefined
  /** Horizontal lines, by their y */
  y?: number[] | undefined
}

interface SnapEntry {
  value: number
  /** How far the target reaches across the line, to size a guide. `null` for a free line */
  from: number | null
  to: number | null
}

/** The snap targets, sorted for fast lookup. Build it once when a drag starts. */
export interface SnapIndex {
  x: SnapEntry[]
  y: SnapEntry[]
}

/** A line to draw while a box lines up with something */
export interface SnapGuide {
  type: "edge"
  /** `x` for a vertical line, `y` for a horizontal one */
  axis: Axis
  /** Where the line sits on its axis */
  position: number
  /** Where the line starts and ends, covering the box and everything it lines up with */
  start: number
  end: number
}

export interface SnapResult {
  /** How far to move the pointer so the box lands on its targets. Add it to the pointer before `edit.update`. */
  nudge: Point
}

export interface SnapMoveOptions {
  /** How close an edge or center must be to snap, in box units. Pass `8 / zoom` to keep it 8 screen pixels. Default: 8 */
  threshold?: number | undefined
}

export interface SnapResizeOptions extends SnapMoveOptions {
  /** The handle being dragged. Only its edges snap. */
  handle: HandlePlacement
  /** `center` when the box resizes around its center, so the opposite edge moves too. Default: `extent` */
  origin?: "extent" | "center" | undefined
  /** Set when the aspect ratio is locked: the nearer axis snaps, and the other follows the ratio. */
  aspectRatio?: number | undefined
}

export interface GetGuidesOptions {
  /** The handle being dragged, so only its edges get guides. Without it, the edges and centers do. */
  handle?: HandlePlacement | undefined
  /** How close counts as lined up. Default: 0.01 */
  precision?: number | undefined
}

const DEFAULT_THRESHOLD = 8

/* -----------------------------------------------------------------------------
 * Index
 * -----------------------------------------------------------------------------*/

/** Collects the edges and centers of `targets`, plus any free `lines`, sorted for lookup. */
export function createSnapIndex(targets: RectInit[], lines: SnapLines = {}): SnapIndex {
  const x: SnapEntry[] = []
  const y: SnapEntry[] = []

  for (const rect of targets) {
    const top = rect.y
    const bottom = rect.y + rect.height
    const left = rect.x
    const right = rect.x + rect.width
    for (const value of [left, left + rect.width / 2, right]) x.push({ value, from: top, to: bottom })
    for (const value of [top, top + rect.height / 2, bottom]) y.push({ value, from: left, to: right })
  }

  for (const value of lines.x ?? []) x.push({ value, from: null, to: null })
  for (const value of lines.y ?? []) y.push({ value, from: null, to: null })

  x.sort(byValue)
  y.sort(byValue)
  return { x, y }
}

/* -----------------------------------------------------------------------------
 * Snapping
 * -----------------------------------------------------------------------------*/

/**
 * The nudge that lines a moving box up with its targets. Each axis snaps on its own,
 * to whichever of the box's edges or center is nearest a target within the threshold.
 */
export function snapMove(box: RectInit, index: SnapIndex, options: SnapMoveOptions = {}): SnapResult {
  const threshold = options.threshold ?? DEFAULT_THRESHOLD
  const x = nearestOffset(index.x, xPoints(box), threshold)
  const y = nearestOffset(index.y, yPoints(box), threshold)
  return { nudge: { x: x ?? 0, y: y ?? 0 } }
}

/**
 * The nudge that lines a resizing box's moving edges up with its targets. Pass the box
 * as it would be without snapping or limits, from `edit.update(point)`.
 */
export function snapResize(box: RectInit, index: SnapIndex, options: SnapResizeOptions): SnapResult {
  const { handle, origin = "extent", aspectRatio } = options
  const threshold = options.threshold ?? DEFAULT_THRESHOLD
  const centered = origin === "center"

  const signX = edgeSign(handle, "w", "e")
  const signY = edgeSign(handle, "n", "s")
  const x = snapAxis(index.x, box.x, box.x + box.width, signX, centered, threshold)
  const y = snapAxis(index.y, box.y, box.y + box.height, signY, centered, threshold)

  if (!aspectRatio || !signX || !signY) return { nudge: { x: x ?? 0, y: y ?? 0 } }

  // keep the nearer snap and move the pointer along the ratio, so it holds whichever axis drives
  const turn = signX * signY
  if (x != null && (y == null || Math.abs(x) <= Math.abs(y))) {
    return { nudge: { x, y: (x / aspectRatio) * turn } }
  }
  if (y != null) return { nudge: { x: y * aspectRatio * turn, y } }
  return { nudge: { x: 0, y: 0 } }
}

/** The guides for a box where it is now: every edge or center that lines up exactly with a target. */
export function getGuides(box: RectInit, index: SnapIndex, options: GetGuidesOptions = {}): SnapGuide[] {
  const { handle, precision = 0.01 } = options
  const left = box.x
  const right = box.x + box.width
  const top = box.y
  const bottom = box.y + box.height

  const xValues = handle ? movingEdges(handle, "w", "e", left, right) : xPoints(box)
  const yValues = handle ? movingEdges(handle, "n", "s", top, bottom) : yPoints(box)

  return [
    ...guidesOn("x", index.x, xValues, top, bottom, precision),
    ...guidesOn("y", index.y, yValues, left, right, precision),
  ]
}

/* -----------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------*/

const byValue = (a: SnapEntry, b: SnapEntry) => a.value - b.value

const xPoints = (box: RectInit) => [box.x, box.x + box.width / 2, box.x + box.width]
const yPoints = (box: RectInit) => [box.y, box.y + box.height / 2, box.y + box.height]

// -1 when the handle moves the start edge, 1 for the end edge, 0 when it moves neither
function edgeSign(handle: HandlePlacement, start: "w" | "n", end: "e" | "s") {
  if (hasEdge(handle, end)) return 1
  if (hasEdge(handle, start)) return -1
  return 0
}

function movingEdges(handle: HandlePlacement, start: "w" | "n", end: "e" | "s", min: number, max: number) {
  if (hasEdge(handle, end)) return [max]
  if (hasEdge(handle, start)) return [min]
  return []
}

// from the center the opposite edge mirrors the dragged one, so its offset turns around
function snapAxis(entries: SnapEntry[], min: number, max: number, sign: number, centered: boolean, threshold: number) {
  if (sign === 0) return undefined
  const dragged = sign > 0 ? max : min
  const opposite = sign > 0 ? min : max

  const draggedOffset = nearestOffset(entries, [dragged], threshold)
  const oppositeOffset = centered ? nearestOffset(entries, [opposite], threshold) : undefined

  if (oppositeOffset == null) return draggedOffset
  if (draggedOffset == null || Math.abs(oppositeOffset) < Math.abs(draggedOffset)) return -oppositeOffset
  return draggedOffset
}

function nearestOffset(entries: SnapEntry[], values: number[], threshold: number) {
  let best: number | undefined
  for (const value of values) {
    const target = nearestEntry(entries, value)
    if (!target) continue
    const offset = target.value - value
    if (Math.abs(offset) > threshold) continue
    if (best == null || Math.abs(offset) < Math.abs(best)) best = offset
  }
  return best
}

function nearestEntry(entries: SnapEntry[], value: number) {
  if (!entries.length) return undefined
  let low = 0
  let high = entries.length - 1
  while (low < high) {
    const mid = (low + high) >> 1
    if (entries[mid].value < value) low = mid + 1
    else high = mid
  }
  const after = entries[low]
  const before = entries[low - 1]
  if (!before) return after
  return value - before.value <= after.value - value ? before : after
}

function guidesOn(
  axis: Axis,
  entries: SnapEntry[],
  values: number[],
  boxFrom: number,
  boxTo: number,
  precision: number,
): SnapGuide[] {
  const guides: SnapGuide[] = []
  for (const value of values) {
    if (guides.some((guide) => Math.abs(guide.position - value) <= precision)) continue
    const matches = entries.filter((entry) => Math.abs(entry.value - value) <= precision)
    if (!matches.length) continue

    let start = boxFrom
    let end = boxTo
    for (const match of matches) {
      if (match.from != null) start = Math.min(start, match.from)
      if (match.to != null) end = Math.max(end, match.to)
    }
    guides.push({ type: "edge", axis, position: value, start, end })
  }
  return guides
}
