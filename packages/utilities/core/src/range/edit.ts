import type {
  RangeChange,
  RangeDestination,
  RangeDrawRules,
  RangeEdge,
  RangeEdit,
  RangeEditOptions,
  RangeReason,
  RangeResult,
  RangeRules,
  RangeStep,
  RangeValue,
} from "./types"

const { abs, ceil, floor, max, min, round } = Math

type Round = (steps: number) => number

// float error off a grid line, a bound or a neighbour doesn't count
const EPSILON = 1e-9

const NONE: RangeValue[] = []

const clamp = (v: number, lo: number, hi: number) => min(max(v, lo), hi)

/* -----------------------------------------------------------------------------
 * Overlap
 * -----------------------------------------------------------------------------*/

/** Whether two ranges share any stretch. Touching ends don't overlap, even a float error apart. */
export const isRangeOverlapping = (a: RangeValue, b: RangeValue) =>
  a.start < b.end - EPSILON && b.start < a.end - EPSILON

/** Whether `range` fits among `others` without overlapping any */
export const isRangeFree = (others: RangeValue[], range: RangeValue) =>
  !others.some((other) => isRangeOverlapping(range, other))

/* -----------------------------------------------------------------------------
 * Snapping
 * -----------------------------------------------------------------------------*/

/**
 * Snaps a value to a snap target within `snapDistance`, or else to the grid. `round` picks the grid line:
 * nearest by default, or `Math.floor` / `Math.ceil`.
 */
export function snapRangeValue(value: number, rules: RangeRules, roundTo: Round = round): number {
  return snapEdge(value, rules, roundTo).value
}

export function snapToGrid(value: number, rules: Pick<RangeRules, "min" | "step">, roundTo: Round = round): number {
  const { step } = rules
  if (!step || step <= 0) return value

  const origin = rules.min ?? 0
  const steps = (value - origin) / step
  const nearest = round(steps)
  return origin + (abs(steps - nearest) < EPSILON ? nearest : roundTo(steps)) * step
}

// strictly past `value`, so a step never lands where it started
function getNextGridLine(value: number, direction: 1 | -1, rules: RangeRules) {
  const { step } = rules
  if (!step || step <= 0) return value + direction

  const origin = rules.min ?? 0
  const steps = (value - origin) / step
  const next = direction > 0 ? floor(steps + EPSILON) + 1 : ceil(steps - EPSILON) - 1
  return origin + next * step
}

export function snapEdge(value: number, rules: RangeRules, roundTo: Round = round) {
  const target = getNearestTarget(value, value, rules)
  if (target) return { value: target.value, snappedTo: target.value }
  return { value: snapToGrid(value, rules, roundTo), snappedTo: undefined }
}

/** The snap target nearest either edge, and the offset that lands that edge on it */
export function getNearestTarget(start: number, end: number, rules: Pick<RangeRules, "snapTargets" | "snapDistance">) {
  const { snapTargets, snapDistance } = rules
  if (!snapTargets?.length || !snapDistance) return

  let best: { offset: number; value: number } | undefined
  for (const target of snapTargets) {
    const offset = abs(target - start) <= abs(target - end) ? target - start : target - end
    if (abs(offset) > snapDistance) continue
    if (!best || abs(offset) < abs(best.offset)) best = { offset, value: target }
  }
  return best
}

/* -----------------------------------------------------------------------------
 * Edits
 * -----------------------------------------------------------------------------*/

/** Moves a range to start at `start`, keeping its size. Either edge sticks to a snap target, else the start snaps. */
export function moveRange<T extends RangeValue, O extends RangeValue = T>(
  range: T,
  start: number,
  rules: RangeRules<O> & RangeDestination<T> = {},
): RangeResult<T, O> {
  const size = range.end - range.start
  const target = getNearestTarget(start, start + size, rules)
  const snapped = target ? start + target.offset : snapToGrid(start, rules)
  return settle(range, range, placeStart(snapped, size, rules), rules, undefined, target?.value)
}

/** Moves one edge of a range to `value`, within the size limits */
export function resizeRange<T extends RangeValue, O extends RangeValue = T>(
  range: T,
  edge: RangeEdge,
  value: number,
  rules: RangeRules<O> & RangeDestination<T> = {},
): RangeResult<T, O> {
  const snapped = snapEdge(value, rules)
  return settle(range, range, placeEdge(range, edge, snapped.value, rules), rules, edge, snapped.snappedTo)
}

/**
 * Draws a range from `anchor` to `value` in whole slots: the slot pressed and the slot under the pointer are in.
 * A press that didn't move draws `size`, or one step.
 */
export function drawRange<O extends RangeValue = RangeValue>(
  anchor: number,
  value: number,
  rules: RangeDrawRules<O> = {},
): RangeResult<RangeValue, O> {
  const step = rules.step ?? 0
  const slotStart = snapRangeValue(anchor, rules, floor)

  if (value === anchor) {
    const size = max(rules.size ?? step, rules.minSize ?? 0)
    const range = placeStart(slotStart, size, rules)
    return settle(undefined, { start: range.start, end: range.start }, range, rules, "end")
  }

  if (value >= anchor) {
    const snapped = snapEdge(value, rules, ceil)
    const from = { start: slotStart, end: slotStart }
    return settle(undefined, from, placeEdge(from, "end", snapped.value, rules), rules, "end", snapped.snappedTo)
  }

  const slotEnd = slotStart + max(step, rules.minSize ?? 0)
  const snapped = snapEdge(value, rules, floor)
  const from = { start: slotEnd, end: slotEnd }
  return settle(undefined, from, placeEdge(from, "start", snapped.value, rules), rules, "start", snapped.snappedTo)
}

/** Moves a range or one edge to the next grid line, or by exactly `amount`. Snap targets don't apply. */
export function stepRange<T extends RangeValue, O extends RangeValue = T>(
  range: T,
  step: RangeStep,
  rules: RangeRules<O> & RangeDestination<T> = {},
): RangeResult<T, O> {
  const edge = step.type === "move" ? "start" : (step.edge ?? "end")
  const from = range[edge]
  const to = step.amount != null ? from + step.direction * step.amount : getNextGridLine(from, step.direction, rules)

  if (step.type === "move") return settle(range, range, placeStart(to, range.end - range.start, rules), rules)
  return settle(range, range, placeEdge(range, edge, to, rules), rules, edge)
}

/** Starts a pointer edit. It keeps the grab offset, so the range doesn't jump to the pointer. */
export function createRangeEdit<T extends RangeValue = RangeValue>(options: RangeEditOptions<T>): RangeEdit<T> {
  switch (options.type) {
    case "move": {
      const { range } = options
      const grab = options.value - range.start
      return { type: "move", update: (value, rules) => moveRange(range, value - grab, rules) }
    }
    case "resize": {
      const { range, edge } = options
      const grab = options.value - range[edge]
      return { type: "resize", update: (value, rules) => resizeRange(range, edge, value - grab, rules) }
    }
    case "draw": {
      const { range: fill, value: anchor } = options
      return {
        type: "draw",
        update(value, rules) {
          const result = drawRange(anchor, value, rules)
          if (!fill) return result as RangeResult<T, any>
          // the placement wins over the item's own fields, its track included
          const range = { ...fill, ...result.range }
          return { ...result, range, changes: [{ after: range }, ...result.changes.slice(1)] }
        },
      }
    }
  }
}

function placeStart(start: number, size: number, rules: RangeRules): RangeValue {
  const lo = rules.min ?? -Infinity
  const hi = rules.max ?? Infinity
  const next = clamp(start, lo, max(lo, hi - size))
  return { start: next, end: next + size }
}

export function placeEdge(range: RangeValue, edge: RangeEdge, value: number, rules: RangeRules): RangeValue {
  const minSize = rules.minSize ?? 0
  const maxSize = rules.maxSize ?? Infinity

  if (edge === "end") {
    const end = clamp(value, range.start + minSize, min(range.start + maxSize, rules.max ?? Infinity))
    return { start: range.start, end }
  }

  const start = clamp(value, max(range.end - maxSize, rules.min ?? -Infinity), range.end - minSize)
  return { start, end: range.end }
}

/* -----------------------------------------------------------------------------
 * Settling: resolve against the others, then check every rule
 * -----------------------------------------------------------------------------*/

interface Placed extends RangeValue {
  reason?: RangeReason | undefined
  pushed?: RangeChange[] | undefined
}

// `item` is the range before the edit; unset for a draw
function settle<T extends RangeValue, O extends RangeValue>(
  item: T | undefined,
  prev: RangeValue,
  next: RangeValue,
  rules: RangeRules<O>,
  edge?: RangeEdge,
  snappedTo?: number,
): RangeResult<T, O> {
  const overlap = rules.overlap ?? "allow"
  const others = overlap === "allow" ? NONE : (rules.others ?? NONE)
  const gaps = getGaps(rules.allowed)

  const placed = resolve(prev, next, rules, edge, others, gaps)
  const range = { start: placed.start, end: placed.end }
  // pushed ranges are out of the way now
  const blockers = placed.pushed ? others.filter((other) => !placed.pushed!.some((c) => c.before === other)) : others
  const reason = placed.reason ?? checkRange(range, rules, blockers, gaps)

  const after = (rules.track === undefined ? { ...item, ...range } : { ...item, ...range, track: rules.track }) as T
  const changes: RangeChange<T | O>[] = [{ before: item, after }]
  if (placed.pushed) changes.push(...(placed.pushed as RangeChange<O>[]))

  const result: RangeResult<T, O> = { range: after, changes, valid: !reason }
  if (reason) result.reason = reason
  // a clamp can pull the snapped edge off its target
  if (snappedTo != null && (range.start === snappedTo || range.end === snappedTo)) result.snappedTo = snappedTo
  return result
}

/** The first rule a range breaks, if any */
export function checkRange(
  range: RangeValue,
  rules: Pick<RangeRules, "min" | "max" | "minSize" | "maxSize" | "validate">,
  blockers: RangeValue[],
  gaps: RangeValue[],
): RangeReason | undefined {
  // a pointer over a track with no size reads NaN
  if (!Number.isFinite(range.start) || !Number.isFinite(range.end)) return "bounds"
  if (range.start < (rules.min ?? -Infinity) - EPSILON || range.end > (rules.max ?? Infinity) + EPSILON) {
    return "bounds"
  }
  const size = range.end - range.start
  if (size < (rules.minSize ?? 0) - EPSILON || size > (rules.maxSize ?? Infinity) + EPSILON) return "size"
  if (!isRangeFree(gaps, range)) return "availability"
  if (!isRangeFree(blockers, range)) return "overlap"
  if (rules.validate && !rules.validate(range)) return "rule"
}

function resolve(
  prev: RangeValue,
  next: RangeValue,
  rules: RangeRules,
  edge: RangeEdge | undefined,
  others: RangeValue[],
  gaps: RangeValue[],
): Placed {
  const open = isRangeFree(gaps, next)
  if (open && isRangeFree(others, next)) return next
  if (rules.overlap === "push" && open) return push(prev, next, rules, edge, others, gaps)
  if (rules.overlap !== "clamp") return next

  // clamp to the free stretch the range started in; checkRange reports one that can't fit
  const { lo, hi } = getFreeStretch(prev, others, gaps, rules)
  const minSize = rules.minSize ?? 0

  if (edge === "end") {
    const end = min(next.end, hi)
    return end - next.start < minSize ? next : { start: next.start, end }
  }
  if (edge === "start") {
    const start = max(next.start, lo)
    return next.end - start < minSize ? next : { start, end: next.end }
  }

  const size = next.end - next.start
  if (hi - lo < size) return next
  const start = clamp(next.start, lo, hi - size)
  return { start, end: start + size }
}

function getFreeStretch(range: RangeValue, others: RangeValue[], gaps: RangeValue[], rules: RangeRules) {
  const stretch = { lo: rules.min ?? -Infinity, hi: rules.max ?? Infinity }
  narrowStretch(stretch, range, others)
  narrowStretch(stretch, range, gaps)
  return stretch
}

function narrowStretch(stretch: { lo: number; hi: number }, range: RangeValue, blockers: RangeValue[]) {
  for (const other of blockers) {
    if (other.end <= range.start) stretch.lo = max(stretch.lo, other.end)
    if (other.start >= range.end) stretch.hi = min(stretch.hi, other.start)
  }
}

/** The stretches outside `allowed`; everything for `[]` */
export function getGaps(allowed: RangeValue[] | undefined): RangeValue[] {
  if (!allowed) return NONE

  const sorted = allowed.slice().sort((a, b) => a.start - b.start)
  const gaps: RangeValue[] = []
  let from = -Infinity
  for (const window of sorted) {
    if (window.start > from) gaps.push({ start: from, end: window.start })
    from = max(from, window.end)
  }
  gaps.push({ start: from, end: Infinity })
  return gaps
}

function push(
  prev: RangeValue,
  next: RangeValue,
  rules: RangeRules,
  edge: RangeEdge | undefined,
  others: RangeValue[],
  gaps: RangeValue[],
): Placed {
  const forward = edge === "end" || (edge !== "start" && next.start >= prev.start)
  const order = others.slice().sort((a, b) => (forward ? a.start - b.start : b.end - a.end))
  const pushed: RangeChange[] = []

  let front = forward ? next.end : next.start
  for (const other of order) {
    const size = other.end - other.start
    if (forward) {
      if (other.end <= next.start) continue
      if (other.start >= front) break
      pushed.push({ before: other, after: { ...other, start: front, end: front + size } })
      front += size
    } else {
      if (other.start >= next.end) continue
      if (other.end <= front) break
      pushed.push({ before: other, after: { ...other, start: front - size, end: front } })
      front -= size
    }
  }

  const inBounds = forward ? front <= (rules.max ?? Infinity) + EPSILON : front >= (rules.min ?? -Infinity) - EPSILON
  return { start: next.start, end: next.end, reason: checkPushed(pushed, inBounds, gaps, rules), pushed }
}

function checkPushed(pushed: RangeChange[], inBounds: boolean, gaps: RangeValue[], rules: RangeRules) {
  if (!inBounds) return "bounds"
  if (pushed.some(({ after }) => !isRangeFree(gaps, after))) return "availability"
  if (rules.validate && !pushed.every(({ after }) => rules.validate!(after))) return "rule"
}
