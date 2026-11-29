import type { RangeEdge, RangeResult, RangeRules, RangeValue } from "./types"

const { abs, ceil, floor, max, min } = Math

const clamp = (v: number, lo: number, hi: number) => min(max(v, lo), hi)

const getBounds = (rules: RangeRules) => ({
  lo: rules.min ?? -Infinity,
  hi: rules.max ?? Infinity,
})

const getMinSize = (rules: RangeRules) => rules.minSize ?? rules.step ?? 0

const getMaxSize = (rules: RangeRules) => rules.maxSize ?? Infinity

/** Whether two ranges share any stretch. Touching ends don't overlap. */
export const isRangeOverlapping = (a: RangeValue, b: RangeValue) => a.start < b.end && b.start < a.end

/** Whether `range` fits among `others` without overlapping any */
export const isRangeFree = (others: RangeValue[], range: RangeValue) =>
  !others.some((other) => isRangeOverlapping(range, other))

/**
 * Snaps a value to the nearest snap target within `snapDistance`, or else to the step grid.
 * `round` picks the grid line: the nearest by default, or `Math.floor` and `Math.ceil` for the one below or above.
 */
export function snapRangeValue(
  value: number,
  rules: RangeRules,
  round: (steps: number) => number = Math.round,
): number {
  const target = getNearestTarget([value], rules)
  if (target) return value + target.offset

  const { step } = rules
  if (!step || step <= 0) return value

  const origin = rules.min ?? 0
  // a hair of tolerance, so a value a float error off a grid line stays on it
  const steps = (value - origin) / step
  return origin + round(Math.abs(steps - Math.round(steps)) < 1e-9 ? Math.round(steps) : steps) * step
}

// the target nearest any of the edges, as the offset that would land that edge on it
function getNearestTarget(edges: number[], rules: RangeRules) {
  const { snapTargets, snapDistance } = rules
  if (!snapTargets?.length || !snapDistance) return

  let best: { offset: number } | undefined
  for (const edge of edges) {
    for (const target of snapTargets) {
      const offset = target - edge
      if (abs(offset) > snapDistance) continue
      if (!best || abs(offset) < abs(best.offset)) best = { offset }
    }
  }
  return best
}

/* -----------------------------------------------------------------------------
 * Edits: each takes the range before the edit and where the pointer or key put it
 * -----------------------------------------------------------------------------*/

/**
 * Moves a range so it starts at `start`, keeping its size. Either edge sticks to a snap target;
 * otherwise the start snaps to the step grid.
 */
export function moveRange(range: RangeValue, start: number, rules: RangeRules = {}): RangeResult {
  const size = range.end - range.start
  const { lo, hi } = getBounds(rules)

  const target = getNearestTarget([start, start + size], rules)
  let nextStart = target ? start + target.offset : snapRangeValue(start, { ...rules, snapTargets: undefined })
  nextStart = clamp(nextStart, lo, max(lo, hi - size))

  return settle(range, { start: nextStart, end: nextStart + size }, rules)
}

/**
 * Moves one edge of a range to `value`, within the size limits. The edge never passes the other one.
 */
export function resizeRange(range: RangeValue, edge: RangeEdge, value: number, rules: RangeRules = {}): RangeResult {
  const { lo, hi } = getBounds(rules)
  const minSize = getMinSize(rules)
  const maxSize = getMaxSize(rules)
  const snapped = snapRangeValue(value, rules)

  if (edge === "end") {
    const end = clamp(snapped, range.start + minSize, min(range.start + maxSize, hi))
    return settle(range, { start: range.start, end: max(end, range.start + minSize) }, rules, edge)
  }

  const start = clamp(snapped, max(range.end - maxSize, lo), range.end - minSize)
  return settle(range, { start: min(start, range.end - minSize), end: range.end }, rules, edge)
}

/**
 * Draws a range from where a press started (`anchor`) to where the pointer is now (`value`), the way a calendar
 * paints its slots: the slot pressed is always in, and the range runs through the slot under the pointer.
 * A press that didn't move draws a range of `size`, or one step.
 */
export function drawRange(
  anchor: number,
  value: number,
  rules: RangeRules & { size?: number | undefined } = {},
): RangeResult {
  const { lo, hi } = getBounds(rules)
  const minSize = getMinSize(rules)
  const maxSize = getMaxSize(rules)
  const slotStart = snapRangeValue(anchor, rules, floor)
  const slotEnd = slotStart + (rules.step ?? 0)

  // a click: the range runs forward from the slot, within the bounds
  if (value === anchor) {
    const size = max(rules.size ?? rules.step ?? 0, minSize)
    const start = clamp(slotStart, lo, max(lo, hi - size))
    return settle({ start, end: start }, { start, end: start + size }, rules, "end")
  }

  if (value >= anchor) {
    const end = clamp(snapRangeValue(value, rules, ceil), slotStart + minSize, min(slotStart + maxSize, hi))
    return settle({ start: slotStart, end: slotStart }, { start: slotStart, end }, rules, "end")
  }

  const end = max(slotEnd, slotStart + minSize)
  const start = clamp(snapRangeValue(value, rules, floor), max(end - maxSize, lo), end - minSize)
  return settle({ start: end, end }, { start, end }, rules, "start")
}

/* -----------------------------------------------------------------------------
 * Overlap: decides what an edit that runs into another range becomes
 * -----------------------------------------------------------------------------*/

function settle(prev: RangeValue, next: RangeValue, rules: RangeRules, edge?: RangeEdge): RangeResult {
  const others = rules.others ?? []
  const overlap = rules.overlap ?? "allow"

  if (overlap === "allow" || isRangeFree(others, next)) return { ...next, valid: true }
  if (overlap === "reject") return { ...next, valid: false }

  // clamp: the range stays within the free stretch it started in
  const { lo, hi } = getFreeStretch(prev, others, rules)
  if (edge === "end") return { start: next.start, end: min(next.end, hi), valid: true }
  if (edge === "start") return { start: max(next.start, lo), end: next.end, valid: true }

  const size = next.end - next.start
  if (hi - lo < size) return { ...next, valid: false }
  const start = clamp(next.start, lo, hi - size)
  return { start, end: start + size, valid: true }
}

// the stretch between the ranges on either side of `range`, within the bounds
function getFreeStretch(range: RangeValue, others: RangeValue[], rules: RangeRules) {
  let { lo, hi } = getBounds(rules)
  for (const other of others) {
    if (other.end <= range.start) lo = max(lo, other.end)
    if (other.start >= range.end) hi = min(hi, other.start)
  }
  return { lo, hi }
}
