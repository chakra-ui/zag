/* -----------------------------------------------------------------------------
 * Ranges
 * -----------------------------------------------------------------------------*/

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

/** The tracks a range of type `T` may move to: its declared `track` type */
export type RangeTrackOf<T> = "track" extends keyof T ? T["track" & keyof T] : string | undefined

/** Where a single edit puts the range, limited to the tracks its type allows */
export interface RangeDestination<T> {
  /** The track these rules belong to. The edited range lands on it. */
  track?: RangeTrackOf<T> | undefined
}

/** One range an edit touches: where it was, and where it goes. `before` is unset for a new range. */
export interface RangeChange<T extends RangeValue = RangeValue> {
  before?: T | undefined
  after: T
}

/* -----------------------------------------------------------------------------
 * Rules and results
 * -----------------------------------------------------------------------------*/

/**
 * What happens when an edit runs into another range on the same track.
 * - `allow`: ranges may overlap
 * - `reject`: the edit is reported as invalid
 * - `clamp`: the edit stops at the other range
 * - `push`: the other ranges move out of the way, in the direction the edit went
 */
export type RangeOverlap = "allow" | "reject" | "clamp" | "push"

/**
 * Why an edit can't be saved.
 * - `bounds`: it runs past `min` or `max`
 * - `size`: it's shorter than `minSize` or longer than `maxSize`
 * - `availability`: it leaves the `allowed` stretches
 * - `overlap`: it covers one of `others`
 * - `rule`: `validate` turned it down
 */
export type RangeReason = "bounds" | "size" | "availability" | "overlap" | "rule"

/** What every edit of one range respects. `T` is the type of `others`, which `pushed` hands back. */
export interface RangeRules<T extends RangeValue = RangeValue> {
  /** The track these rules belong to. The edited range lands on it. */
  track?: string | undefined
  /** The lowest value a range can reach */
  min?: number | undefined
  /** The highest value a range can reach */
  max?: number | undefined
  /** The grid values snap to, counted from `min`. Default: no snapping */
  step?: number | undefined
  /** The shortest a range can be. Default: 0 */
  minSize?: number | undefined
  /** The longest a range can be */
  maxSize?: number | undefined
  /** How an edit treats the other ranges on its track. Default: `allow` */
  overlap?: RangeOverlap | undefined
  /** The other ranges on the track, for `overlap`. Leave out any that may be covered. */
  others?: T[] | undefined
  /** The stretches a range must fit inside, like opening hours. Unset allows anywhere; `[]` allows nowhere. */
  allowed?: RangeValue[] | undefined
  /** Any other check. It runs on every range an edit places, pushed ones included. */
  validate?: ((range: RangeValue) => boolean) | undefined
  /** Values an edge sticks to when it comes within `snapDistance`, like a playhead or another range's edge */
  snapTargets?: number[] | undefined
  /** How close an edge must come to a snap target, in the same units */
  snapDistance?: number | undefined
}

/** The rules for a draw, which also says how long a click draws */
export interface RangeDrawRules<T extends RangeValue = RangeValue> extends RangeRules<T> {
  /** What a press that didn't move draws. Default: one `step` */
  size?: number | undefined
}

/** Where an edit puts a range. `T` is the edited range's type, `O` the type of `others`. */
export interface RangeResult<T extends RangeValue = RangeValue, O extends RangeValue = T> extends RangeChangeResult<
  T | O
> {
  /** The edited range at its new place. When invalid, where the edit would put it, for a preview. */
  range: T
}

/** Where an edit puts every range it touches, and whether it can be saved */
export interface RangeChangeResult<T extends RangeValue = RangeValue> {
  /** The edited range first, then any it moved. Feed them to `applyRangeEdit`. */
  changes: RangeChange<T>[]
  /** Whether the edit can be saved */
  valid: boolean
  /** Why it can't, when it can't */
  reason?: RangeReason | undefined
  /** The change that broke a rule */
  failed?: RangeChange<T> | undefined
  /** The snap target an edge stuck to, to draw a guide line at */
  snappedTo?: number | undefined
}

/* -----------------------------------------------------------------------------
 * Edits
 * -----------------------------------------------------------------------------*/

/**
 * - `move`: the range follows the pointer, keeping its size
 * - `resize`: one edge follows the pointer
 * - `draw`: a new range runs from where the press started to the pointer
 */
export type RangeEditType = "move" | "resize" | "draw"

export type RangeEditOptions<T extends RangeValue = RangeValue> =
  | {
      type: "move"
      /** The range before the edit */
      range: T
      /** The value under the pointer when the press started */
      value: number
    }
  | {
      type: "resize"
      edge: RangeEdge
      range: T
      value: number
    }
  | ({
      type: "draw"
      /** Where the press started */
      value: number
    } & RangeDrawFill<T>)

// an item type needs the item to fill in, so the result really has its fields
type RangeDrawFill<T extends RangeValue> = RangeValue extends T
  ? { range?: T | undefined }
  : {
      /** What the drawn range fills in, like a new booking's title. Its `start` and `end` are ignored. */
      range: T
    }

export interface RangeEdit<T extends RangeValue = RangeValue> {
  type: RangeEditType
  /** The range for the value under the pointer, by the rules of the track it's over */
  update<O extends RangeValue = RangeValue>(
    value: number,
    rules?: RangeDrawRules<O> & RangeDestination<T>,
  ): RangeResult<T, O>
}

export interface RangeStep {
  /** Move the whole range, or resize one edge */
  type: "move" | "resize"
  /** The edge a resize moves. Default: `end` */
  edge?: RangeEdge | undefined
  /** Back or forward along the track */
  direction: 1 | -1
  /** How far to go, exactly. Default: to the next grid line, or 1 without a `step` */
  amount?: number | undefined
}

/* -----------------------------------------------------------------------------
 * Lists
 * -----------------------------------------------------------------------------*/

/** The rules of one track in an edit across tracks. Overlap there is allowed or rejected. */
export type RangeTrackRules = Omit<RangeRules, "track" | "others" | "overlap" | "snapTargets" | "snapDistance"> & {
  overlap?: "allow" | "reject" | undefined
}

/** What an edit of several ranges, maybe across tracks, is checked against */
export interface RangeChangeRules<T extends TrackRange = TrackRange> {
  /** Every range on the board. The ones in the edit are skipped; the rest block on their tracks. */
  items?: T[] | undefined
  /** The rules of a track: bounds, grid, size, `allowed` and `overlap` */
  trackRules?: ((track: string | undefined) => RangeTrackRules | undefined) | undefined
  /** Checks the whole edit, like a room's capacity or linked clips staying in sync */
  validate?: ((changes: RangeChange<T>[]) => boolean) | undefined
}

export interface RangeGroupRules<T extends TrackRange = TrackRange> extends RangeChangeRules<T> {
  /** Where each range goes, one of its declared tracks. Default: its own track */
  track?: ((range: T) => T["track"]) | undefined
  /** The range the grid snaps from, like the one the pointer grabbed. Default: the first */
  anchor?: string | undefined
  /** Values any edge in the group sticks to when it comes within `snapDistance` */
  snapTargets?: number[] | undefined
  snapDistance?: number | undefined
}

export interface RangeRippleRules<T extends TrackRange = TrackRange> extends RangeChangeRules<T> {
  /** Which later ranges shift with the edit, like the tracks a sync lock holds. Default: the same track */
  participates?: ((range: T) => boolean) | undefined
  snapTargets?: number[] | undefined
  snapDistance?: number | undefined
}

export interface RangeLane {
  /** The lane the range sits in, from 0 */
  lane: number
  /** How many lanes its overlapping group needs. More than one means it overlaps another range. */
  lanes: number
}

/* -----------------------------------------------------------------------------
 * Scales
 * -----------------------------------------------------------------------------*/

export interface RangeRect {
  left: number
  top: number
  width: number
  height: number
}

export interface RangeScaleOptions {
  /** The value at the track's start */
  min: number
  /** The value at the track's end */
  max: number
  /** The track's box on screen, to read pointer positions */
  rect?: RangeRect | undefined
  /** The direction the track runs. Default: `horizontal` */
  orientation?: "horizontal" | "vertical" | undefined
  /** Right-to-left runs a horizontal track from its right edge */
  dir?: "ltr" | "rtl" | undefined
}

export interface RangeScale {
  /** The value under a pointer, from `rect`. NaN on a track with no size, which every edit rejects. */
  valueAt(point: { x: number; y: number }): number
  /** Where a value sits along the track, as a fraction of its length */
  toFraction(value: number): number
  /** Where a range sits on the track, as fractions of its length, cut to the track. Null when it's off the track. */
  getPlacement(range: RangeValue): { offset: number; size: number } | null
}

export interface RangeTicksOptions {
  /** The value at the track's start */
  min: number
  /** The value at the track's end */
  max: number
  /** The track's length in px */
  size: number
  /** The least room between labels, in px. Default: 64 */
  minSpacing?: number | undefined
  /** The steps to choose from, smallest first. Default: 1, 2 and 5 times powers of ten. */
  steps?: number[] | undefined
}

export interface TrackBox<T> {
  track: T
  rect: { top: number; bottom: number; left: number; right: number }
}
