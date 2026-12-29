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
  const isStaying = (item: TreeRow) => !isDraggedRow(item, dragValues)
  const isDragged = !isStaying(row)
  const isBelow = !isDragged && hit.placement === "before"

  const above = !isDragged && !isBelow ? row : rows.slice(0, index).findLast(isStaying)
  const below = isBelow ? row : rows.slice(index + 1).find(isStaying)
  if (!above && !below) return null

  const next = above && rows[rows.indexOf(above) + 1]
  const isOpen = !!next && next.path.length > above.path.length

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

interface TreeIndicatorOptions {
  rows: TreeRow[]
  target: string
  placement: DropPlacement
}

/** Where the line is drawn for a target: "after" an open folder is below its last visible row */
export function getTreeIndicator(options: TreeIndicatorOptions): DropIndicatorDetails | null {
  const { rows, target, placement } = options
  const index = rows.findIndex((row) => row.value === target)
  if (index === -1 || placement === "on") return null

  const depth = rows[index].path.length
  if (placement === "before") {
    const above = rows[index - 1]
    return above ? { value: above.value, placement: "after", depth } : { value: target, placement, depth }
  }

  const last = rows.findLast((row) => row.path.includes(target))!
  return { value: last.value, placement, depth }
}
