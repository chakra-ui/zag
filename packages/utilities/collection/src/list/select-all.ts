import type { ListCollection } from "./collection"

export interface SelectAllCoverage {
  enabled: string[]
  checked: boolean
  indeterminate: boolean
}

/** Whether the selection covers every enabled item, some, or none. */
export function getSelectAllCoverage(collection: ListCollection<any>, value: string[]): SelectAllCoverage {
  const enabled = collection.getEnabledValues()
  const selected = new Set(value)
  let count = 0
  for (const v of enabled) if (selected.has(v)) count++
  const checked = enabled.length > 0 && count === enabled.length
  return { enabled, checked, indeterminate: count > 0 && !checked }
}

/** Adds every enabled item to the selection, keeping its order. */
export function selectAllValues(collection: ListCollection<any>, value: string[]): string[] {
  const selected = new Set(value)
  return [...value, ...collection.getEnabledValues().filter((v) => !selected.has(v))]
}

/** Deselects every enabled item when all are selected, otherwise selects them all. */
export function toggleSelectAll(collection: ListCollection<any>, value: string[]): string[] {
  const { enabled, checked } = getSelectAllCoverage(collection, value)
  if (!checked) return selectAllValues(collection, value)
  const enabledSet = new Set(enabled)
  return value.filter((v) => !enabledSet.has(v))
}

/** Whether going from `prev` to `next` adds values past `max`. Removing values is always allowed. */
export function exceedsMaxSelected(prev: string[], next: string[], max: number | undefined) {
  return max != null && next.length > prev.length && next.length > max
}

export interface ListNavigationOptions {
  /** Values reached before the items, like a select-all option */
  before?: string[] | undefined
  /** Values reached after the items, like a create option */
  after?: string[] | undefined
}

export interface ListNavigation {
  first: string | null
  last: string | null
  has: (value: string | null) => boolean
  next: (value: string | null, loop?: boolean) => string | null
  prev: (value: string | null, loop?: boolean) => string | null
}

/** Moves through the enabled items in display order, with extra values like select-all before and create after */
export function createListNavigation(
  collection: ListCollection<any>,
  options: ListNavigationOptions = {},
): ListNavigation {
  const { before = [], after = [] } = options
  const values = [...before, ...collection.getEnabledValues(), ...after]
  const first = values[0] ?? null
  const last = values[values.length - 1] ?? null

  function next(value: string | null, loop = false) {
    const index = value == null ? -1 : values.indexOf(value)
    if (index === -1) return first
    if (index === values.length - 1) return loop ? first : null
    return values[index + 1]
  }

  function prev(value: string | null, loop = false) {
    const index = value == null ? -1 : values.indexOf(value)
    if (index === -1) return last
    if (index === 0) return loop ? last : null
    return values[index - 1]
  }

  function has(value: string | null) {
    return value != null && (values.includes(value) || collection.has(value))
  }

  return { first, last, has, next, prev }
}
