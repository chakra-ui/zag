import type { CollectionItem, ListCollection } from "@zag-js/collection"

/** The row `step` enabled rows away, stopping at either end */
export function stepRow(collection: ListCollection<CollectionItem>, fromRow: number, step: number) {
  const direction = Math.sign(step)
  let remaining = Math.abs(step)
  let row = fromRow
  let found = fromRow

  while (remaining > 0) {
    row += direction
    if (row < 0 || row >= collection.size) break
    if (collection.getItemDisabled(collection.at(row))) continue
    found = row
    remaining--
  }

  return found
}

export function getNearestEnabledRow(collection: ListCollection<CollectionItem>, row: number) {
  if (!collection.getItemDisabled(collection.at(row))) return row
  const next = stepRow(collection, row, 1)
  return next !== row ? next : stepRow(collection, row, -1)
}

export function getBoundaryRow(collection: ListCollection<CollectionItem>, boundary: "first" | "last") {
  return boundary === "first" ? stepRow(collection, -1, 1) : stepRow(collection, collection.size, -1)
}
