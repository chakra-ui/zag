import type { CollectionItem, ListCollection } from "@zag-js/collection"

/** Copies of the items a looping wheel renders */
export const LOOP_COPIES = 7
const MIDDLE_COPY = Math.floor(LOOP_COPIES / 2)

export interface RowOptions<T extends CollectionItem = CollectionItem> {
  collection: ListCollection<T>
  loop: boolean
}

export function getRowCount({ collection, loop }: RowOptions) {
  return collection.size * (loop ? LOOP_COPIES : 1)
}

export function getRowItem<T extends CollectionItem>({ collection }: RowOptions<T>, row: number): T | null {
  const size = collection.size
  if (size === 0) return null
  return collection.at(((row % size) + size) % size)
}

/** The row showing `value` nearest `fromRow`; the middle copy without one */
export function getRowOf({ collection, loop }: RowOptions, value: string | null, fromRow?: number) {
  const index = collection.indexOf(value)
  if (index === -1) return -1
  if (!loop) return index
  const size = collection.size
  const start = fromRow ?? MIDDLE_COPY * size + index
  return Math.round((start - index) / size) * size + index
}

/** The row `step` enabled rows away, stopping at either end */
export function stepRow(options: RowOptions, fromRow: number, step: number) {
  const rowCount = getRowCount(options)
  const direction = Math.sign(step)
  let remaining = Math.abs(step)
  let row = fromRow
  let found = fromRow

  while (remaining > 0) {
    row += direction
    if (row < 0 || row >= rowCount) break
    if (options.collection.getItemDisabled(getRowItem(options, row))) continue
    found = row
    remaining--
  }

  return found
}

export function getNearestEnabledRow(options: RowOptions, row: number) {
  if (!options.collection.getItemDisabled(getRowItem(options, row))) return row
  const next = stepRow(options, row, 1)
  return next !== row ? next : stepRow(options, row, -1)
}

export function getBoundaryRow(options: RowOptions, row: number, boundary: "first" | "last") {
  const size = options.collection.size
  const copyStart = row - (((row % size) + size) % size)
  return boundary === "first" ? stepRow(options, copyStart - 1, 1) : stepRow(options, copyStart + size, -1)
}

export function shouldRecenter({ collection, loop }: RowOptions, row: number) {
  if (!loop) return false
  if (collection.size === 0) return false
  return Math.abs(Math.floor(row / collection.size) - MIDDLE_COPY) > 1
}
