import { checkRange, getGaps, getNearestTarget, placeEdge, snapEdge, snapToGrid } from "./edit"
import type {
  RangeChange,
  RangeChangeResult,
  RangeChangeRules,
  RangeGroupRules,
  RangeLane,
  RangeRippleRules,
  RangeTrackRules,
  TrackRange,
} from "./types"

const EPSILON = 1e-9

/** `ranges` with each change's `after` swapped in by `id`; new ones are added. Use it for the preview and the save. */
export function applyRangeEdit<T extends TrackRange>(ranges: T[], changes: RangeChange<T>[]): T[] {
  if (!changes.length) return ranges

  assertChanges(changes)
  const byId = new Map(changes.map((change) => [change.after.id, change.after]))
  const next = ranges.map((range) => {
    const update = byId.get(range.id)
    if (!update) return range
    byId.delete(range.id)
    return update
  })

  return byId.size ? next.concat(Array.from(byId.values())) : next
}

/* -----------------------------------------------------------------------------
 * Edits across tracks: build the changes, then check them all in one place
 * -----------------------------------------------------------------------------*/

/**
 * Checks an edit of several ranges. Each `after` must fit its own track's rules and stay clear of the ranges
 * there, settled or moving; then `validate` sees the whole edit. Build custom edits, like a roll, and check them here.
 */
export function checkRangeChanges<T extends TrackRange>(
  changes: RangeChange<T>[],
  rules: RangeChangeRules<T> = {},
): RangeChangeResult<T> {
  assertChanges(changes)
  const moving = new Set(changes.map((change) => change.after.id))
  const settled = (rules.items ?? []).filter((item) => !moving.has(item.id))

  for (const change of changes) {
    const { after } = change
    const trackRules = rules.trackRules?.(after.track) ?? {}
    const blockers = trackRules.overlap === "reject" ? getBlockers(after, settled, changes) : []
    const reason = checkRange(after, trackRules, blockers, getGaps(trackRules.allowed))
    if (reason) return { changes, valid: false, reason, failed: change }
  }

  if (rules.validate && !rules.validate(changes)) return { changes, valid: false, reason: "rule" }
  return { changes, valid: true }
}

/**
 * Moves a selection by `delta`, each range to its `track`. Any edge near a snap target sticks to it, or else the
 * `anchor` snaps to its track's grid. The group stops together at the bounds.
 */
export function moveRanges<T extends TrackRange>(
  ranges: T[],
  delta: number,
  rules: RangeGroupRules<T> = {},
): RangeChangeResult<T> {
  if (!ranges.length) return { changes: [], valid: true }

  const getTrack = (range: T) => (rules.track ? rules.track(range) : range.track)
  const getRules = (range: T): RangeTrackRules => rules.trackRules?.(getTrack(range)) ?? {}

  const anchor = (rules.anchor != null && ranges.find((range) => range.id === rules.anchor)) || ranges[0]!
  const target = getGroupTarget(ranges, delta, rules)
  let shift = target ? delta + target.offset : snapToGrid(anchor.start + delta, getRules(anchor)) - anchor.start

  // each range's own bounds hold the whole group
  let lo = -Infinity
  let hi = Infinity
  for (const range of ranges) {
    const { min = -Infinity, max = Infinity } = getRules(range)
    lo = Math.max(lo, min - range.start)
    hi = Math.min(hi, max - range.end)
  }
  shift = Math.min(Math.max(shift, lo), Math.max(lo, hi))

  const changes = ranges.map((before) => ({
    before,
    after: { ...before, track: getTrack(before), start: before.start + shift, end: before.end + shift },
  }))

  const result = checkRangeChanges(changes, rules)
  if (target && shift === delta + target.offset) result.snappedTo = target.value
  return result
}

/**
 * Moves a range's end to `value` and shifts every later range that `participates` by the same amount, keeping
 * their gaps: a ripple trim. Later ranges move even when they don't touch the edited one.
 */
export function rippleRange<T extends TrackRange>(
  range: T,
  value: number,
  rules: RangeRippleRules<T> = {},
): RangeChangeResult<T> {
  const trackRules = rules.trackRules?.(range.track) ?? {}
  const snapped = snapEdge(value, { ...trackRules, snapTargets: rules.snapTargets, snapDistance: rules.snapDistance })
  const after = { ...range, ...placeEdge(range, "end", snapped.value, trackRules) }
  const shift = after.end - range.end

  const changes: RangeChange<T>[] = [{ before: range, after }]
  const participates = rules.participates ?? ((item: T) => item.track === range.track)

  if (shift !== 0) {
    for (const item of rules.items ?? []) {
      const later = item.start >= range.end - EPSILON
      if (item.id === range.id || !later || !participates(item)) continue
      changes.push({ before: item, after: { ...item, start: item.start + shift, end: item.end + shift } })
    }
  }

  const result = checkRangeChanges(changes, rules)
  if (snapped.snappedTo != null && after.end === snapped.snappedTo) result.snappedTo = snapped.snappedTo
  return result
}

// one change per range, and an update keeps its id, so checking and applying agree
function assertChanges(changes: RangeChange<TrackRange>[]) {
  const seen = new Set<string>()
  for (const { before, after } of changes) {
    if (before && before.id !== after.id) {
      throw new Error(`[zag-js > range] a change can't turn "${before.id}" into "${after.id}"`)
    }
    if (seen.has(after.id)) throw new Error(`[zag-js > range] more than one change for "${after.id}"`)
    seen.add(after.id)
  }
}

function getBlockers<T extends TrackRange>(range: T, settled: T[], changes: RangeChange<T>[]) {
  const blockers: T[] = []
  for (const item of settled) if (item.track === range.track) blockers.push(item)
  for (const { after } of changes) if (after !== range && after.track === range.track) blockers.push(after)
  return blockers
}

function getGroupTarget(ranges: TrackRange[], delta: number, rules: RangeGroupRules<any>) {
  let best: { offset: number; value: number } | undefined
  for (const range of ranges) {
    const target = getNearestTarget(range.start + delta, range.end + delta, rules)
    if (target && (!best || Math.abs(target.offset) < Math.abs(best.offset))) best = target
  }
  return best
}

/* -----------------------------------------------------------------------------
 * Stacking
 * -----------------------------------------------------------------------------*/

/**
 * Places overlapping ranges side by side, per track. Each takes the first free lane, and a group that overlaps,
 * directly or through others, shares one lane count.
 */
export function stackRanges(ranges: TrackRange[]): Map<string, RangeLane> {
  const result = new Map<string, RangeLane>()

  const tracks = new Map<string | undefined, TrackRange[]>()
  for (const range of ranges) {
    const list = tracks.get(range.track)
    if (list) list.push(range)
    else tracks.set(range.track, [range])
  }

  for (const list of tracks.values()) stackTrack(list, result)
  return result
}

function stackTrack(ranges: TrackRange[], result: Map<string, RangeLane>) {
  ranges.sort((a, b) => a.start - b.start || b.end - a.end)

  // when each lane frees up
  const laneEnds: number[] = []
  let group: { id: string; lane: number }[] = []
  let groupEnd = -Infinity

  const closeGroup = () => {
    const lanes = laneEnds.length
    for (const item of group) result.set(item.id, { lane: item.lane, lanes })
    group = []
    laneEnds.length = 0
  }

  for (const range of ranges) {
    if (group.length && range.start >= groupEnd) closeGroup()

    let lane = laneEnds.findIndex((end) => end <= range.start)
    if (lane === -1) lane = laneEnds.length
    laneEnds[lane] = range.end

    group.push({ id: range.id, lane })
    groupEnd = Math.max(groupEnd, range.end)
  }

  closeGroup()
}
