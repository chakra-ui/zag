import type { CollisionResult, DropIndicatorDetails, DropPlacement } from "../dnd.types"

export interface TreeRow {
  value: string
  /** The values from the top level down to the row itself */
  path: string[]
}

export interface TreeGap {
  above: TreeRow | undefined
  below: TreeRow | undefined
  /** The depth to start from, before any sideways movement */
  depth: number
  minDepth: number
  maxDepth: number
  /** Whether the pointer is on the row below the gap */
  isBelow: boolean
}

export interface TreeDrop {
  target: string
  placement: DropPlacement
  indicator: DropIndicatorDetails
}

export const isDraggedRow = (row: TreeRow, dragValues: Set<string>) => row.path.some((value) => dragValues.has(value))

interface TreeGapOptions {
  /** Every visible row, the dragged ones included */
  rows: TreeRow[]
  /** The row next to the gap */
  index: number
  placement: DropPlacement
  dragValues: Set<string>
}

/** The gap between two rows that stay in place, and the depths that fit in it */
export function getTreeGap(options: TreeGapOptions): TreeGap | null {
  const { rows, index, placement, dragValues } = options
  const row = rows[index]
  if (!row) return null

  const isDragged = isDraggedRow(row, dragValues)
  const isBelow = !isDragged && placement === "before"

  const aboveIndex = !isDragged && !isBelow ? index : findStayingRow(rows, dragValues, index - 1, -1)
  const above = rows[aboveIndex]
  const below = isBelow ? row : rows[findStayingRow(rows, dragValues, index + 1, 1)]
  if (!above && !below) return null

  const next = rows[aboveIndex + 1]
  const isOpen = above && next && next.path.length > above.path.length

  const minDepth = below?.path.length ?? 1
  const maxDepth = above ? above.path.length + (isOpen ? 1 : 0) : 1

  // Over the dragged rows, start from the depth they came from
  const depth = isDragged ? row.path.findIndex((value) => dragValues.has(value)) + 1 : row.path.length

  return { above, below, depth: clampDepth(depth, minDepth, maxDepth), minDepth, maxDepth, isBelow }
}

const clampDepth = (depth: number, min: number, max: number) => Math.max(min, Math.min(depth, max))

/** Where the only dragged row is. `-1` with several, since dropping them side by side always moves something */
export function getSourceIndex(rows: TreeRow[], dragValues: Set<string>): number {
  return dragValues.size === 1 ? rows.findIndex((row) => dragValues.has(row.value)) : -1
}

interface TreeDropOptions {
  rows: TreeRow[]
  gap: TreeGap
  /** From `getSourceIndex` */
  sourceIndex: number
  /** How many levels the pointer moved in (positive) or out (negative) */
  steps: number
  placements: DropPlacement[]
}

/** Where a drop in the gap lands. `null` when the row is already there */
export function getTreeDrop(options: TreeDropOptions): TreeDrop | null {
  const { rows, gap, sourceIndex, steps, placements } = options
  const { above, below, minDepth, maxDepth, isBelow } = gap
  const depth = clampDepth(gap.depth + steps, minDepth, maxDepth)

  const source = rows[sourceIndex]
  if (source && rows[sourceIndex - 1] === above && source.path.length === depth) return null

  const indicator: DropIndicatorDetails = above
    ? { value: above.value, placement: "after", depth }
    : { value: below!.value, placement: "before", depth }

  const isInside = !above || depth > above.path.length
  const before: TreeDrop | null =
    below?.path.length === depth ? { target: below.value, placement: "before", indicator } : null

  if (isInside) return before ?? { target: above!.value, placement: "on", indicator }

  const after: TreeDrop = { target: above.path[depth - 1], placement: "after", indicator }
  if (!before) return after

  // Both land in the same spot, so use the other when `dropPlacements` leaves one out
  if (isBelow) return placements.includes("before") ? before : after
  return placements.includes("after") ? after : before
}

export interface TreeSpot extends CollisionResult {
  /** The row's place in `rows` */
  index: number
}

interface TreeSpotsOptions {
  rows: TreeRow[]
  dragValues: Set<string>
}

/** Every spot the keyboard could step to, top to bottom: the gaps, and the closed rows themselves */
export function getTreeSpots(options: TreeSpotsOptions): TreeSpot[] {
  const { rows, dragValues } = options
  const spots: TreeSpot[] = []

  rows.forEach((row, index) => {
    if (isDraggedRow(row, dragValues)) return
    if (spots.length === 0) spots.push({ value: row.value, placement: "before", index })
    // The gap below an open folder is already inside it
    const isOpen = rows[index + 1]?.path.length > row.path.length
    if (!isOpen) spots.push({ value: row.value, placement: "on", index })
    spots.push({ value: row.value, placement: "after", index })
  })

  return spots
}

/** The gap the dragged row is in when it's picked up */
export function getTreeStartSpot(options: TreeSpotsOptions & { source: string }): CollisionResult | null {
  const { rows, dragValues, source } = options
  const index = rows.findIndex((row) => row.value === source)
  const above = rows[findStayingRow(rows, dragValues, index - 1, -1)]
  if (above) return { value: above.value, placement: "after" }
  const first = rows[findStayingRow(rows, dragValues, 0, 1)]
  return first ? { value: first.value, placement: "before" } : null
}

function findStayingRow(rows: TreeRow[], dragValues: Set<string>, start: number, step: -1 | 1): number {
  for (let index = start; index >= 0 && index < rows.length; index += step) {
    if (!isDraggedRow(rows[index], dragValues)) return index
  }
  return -1
}
