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
  hit: CollisionResult
  dragValues: Set<string>
}

/** The gap between two rows that stay in place, and the depths that fit in it */
export function getTreeGap(options: TreeGapOptions): TreeGap | null {
  const { rows, hit, dragValues } = options
  const index = rows.findIndex((row) => row.value === hit.value)
  if (index === -1) return null

  const row = rows[index]
  const isDragged = isDraggedRow(row, dragValues)
  const isBelow = !isDragged && hit.placement === "before"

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

interface TreeDropOptions {
  rows: TreeRow[]
  gap: TreeGap
  dragValues: Set<string>
  /** How many levels the pointer moved in (positive) or out (negative) */
  steps: number
}

/** Where a drop in the gap lands. `null` when the row is already there */
export function getTreeDrop(options: TreeDropOptions): TreeDrop | null {
  const { rows, gap, dragValues, steps } = options
  const { above, below, minDepth, maxDepth, isBelow } = gap
  const depth = clampDepth(gap.depth + steps, minDepth, maxDepth)

  if (dragValues.size === 1) {
    const index = rows.findIndex((row) => dragValues.has(row.value))
    if (index !== -1 && rows[index - 1] === above && rows[index].path.length === depth) return null
  }

  const indicator: DropIndicatorDetails = above
    ? { value: above.value, placement: "after", depth }
    : { value: below!.value, placement: "before", depth }

  const isInside = !above || depth > above.path.length
  if (below?.path.length === depth && (isInside || isBelow)) {
    return { target: below.value, placement: "before", indicator }
  }
  if (isInside) return { target: above!.value, placement: "on", indicator }
  return { target: above.path[depth - 1], placement: "after", indicator }
}

interface TreeSpotsOptions {
  rows: TreeRow[]
  dragValues: Set<string>
  canDropOn: (value: string) => boolean
}

/** Every spot the keyboard steps through, top to bottom: the gaps, and the closed folders that take a drop */
export function getTreeSpots(options: TreeSpotsOptions): CollisionResult[] {
  const { rows, dragValues, canDropOn } = options
  const spots: CollisionResult[] = []

  rows.forEach((row, index) => {
    if (isDraggedRow(row, dragValues)) return
    if (spots.length === 0) spots.push({ value: row.value, placement: "before" })
    // The gap below an open folder is already inside it
    const isOpen = rows[index + 1]?.path.length > row.path.length
    if (!isOpen && canDropOn(row.value)) spots.push({ value: row.value, placement: "on" })
    spots.push({ value: row.value, placement: "after" })
  })

  return spots
}

/** The gap the dragged row is in when it's picked up */
export function getTreeStartSpot(
  options: Omit<TreeSpotsOptions, "canDropOn"> & { source: string },
): CollisionResult | null {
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
