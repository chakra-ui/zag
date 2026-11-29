import type { TrackRange } from "./types"

export interface RangeLane {
  /** The lane the range sits in, from 0 */
  lane: number
  /**
   * How many lanes its group of overlapping ranges needs, so each can take `1 / lanes` of the width.
   * More than one means the range overlaps another.
   */
  lanes: number
}

/**
 * Places overlapping ranges side by side, per track. Each range takes the first lane free at its start,
 * and every range in a group that overlaps, directly or through others, shares the group's lane count.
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
  const sorted = ranges.sort((a, b) => a.start - b.start || b.end - a.end)

  // where each lane is busy until; a lane is free once its end is at or before the next start
  const laneEnds: number[] = []
  let group: { id: string; lane: number }[] = []
  let groupEnd = -Infinity

  const closeGroup = () => {
    const lanes = laneEnds.length
    for (const item of group) result.set(item.id, { lane: item.lane, lanes })
    group = []
    laneEnds.length = 0
  }

  for (const range of sorted) {
    if (group.length && range.start >= groupEnd) closeGroup()

    let lane = laneEnds.findIndex((end) => end <= range.start)
    if (lane === -1) lane = laneEnds.length
    laneEnds[lane] = range.end

    group.push({ id: range.id, lane })
    groupEnd = Math.max(groupEnd, range.end)
  }

  closeGroup()
}
