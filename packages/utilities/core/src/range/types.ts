/** A stretch along one axis, in the caller's units: minutes, milliseconds, frames */
export interface RangeValue {
  start: number
  end: number
}

/** A range with an identity, placed on a track: a room, a day, a resource, a video track */
export interface TrackRange extends RangeValue {
  id: string
  track?: string | undefined
}

export type RangeEdge = "start" | "end"

/**
 * What happens when an edit runs into another range on the same track.
 * - `allow`: ranges may overlap
 * - `reject`: the edit is reported as invalid
 * - `clamp`: the edit stops at the other range
 */
export type RangeOverlap = "allow" | "reject" | "clamp"

export interface RangeRules {
  /** The lowest value a range can reach */
  min?: number | undefined
  /** The highest value a range can reach */
  max?: number | undefined
  /** The grid values snap to, counted from `min`. Default: no snapping */
  step?: number | undefined
  /** The shortest a range can be. Default: `step`, or 0 */
  minSize?: number | undefined
  /** The longest a range can be */
  maxSize?: number | undefined
  /** How an edit treats the other ranges on its track. Default: `allow` */
  overlap?: RangeOverlap | undefined
  /** The other ranges on the track, for `overlap` */
  others?: RangeValue[] | undefined
  /** Values an edge sticks to when it comes within `snapDistance`, like a playhead or another range's edge */
  snapTargets?: number[] | undefined
  /** How close an edge must come to a snap target, in the same units */
  snapDistance?: number | undefined
}

export interface RangeResult extends RangeValue {
  /** False when the range breaks `overlap: "reject"` */
  valid: boolean
}
