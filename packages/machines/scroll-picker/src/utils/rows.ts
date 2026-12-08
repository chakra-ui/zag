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

/**
 * The enabled row nearest a scroll position in rows, which can be fractional.
 * Ties go the way the position leans. -1 when every row is disabled.
 */
export function getNearestEnabledRow(collection: ListCollection<CollectionItem>, position: number) {
  const count = collection.size
  const start = Math.max(0, Math.min(count - 1, Math.round(position)))
  const lean = position >= start ? 1 : -1
  const isEnabled = (row: number) => row >= 0 && row < count && !collection.getItemDisabled(collection.at(row))

  for (let distance = 0; distance < count; distance++) {
    if (isEnabled(start + distance * lean)) return start + distance * lean
    if (isEnabled(start - distance * lean)) return start - distance * lean
  }

  return -1
}

export function getBoundaryRow(collection: ListCollection<CollectionItem>, boundary: "first" | "last") {
  return boundary === "first" ? stepRow(collection, -1, 1) : stepRow(collection, collection.size, -1)
}
