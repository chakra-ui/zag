import type { RangeValue } from "./types"

export interface RangeScaleOptions {
  /** The value at the track's start */
  min: number
  /** The value at the track's end */
  max: number
  /** The track's box on screen, to read pointer positions */
  rect?: { left: number; top: number; width: number; height: number } | undefined
  /** The direction the track runs. Default: `horizontal` */
  orientation?: "horizontal" | "vertical" | undefined
  /** Right-to-left runs a horizontal track from its right edge */
  dir?: "ltr" | "rtl" | undefined
}

export interface RangeScale {
  /** The value under a pointer, from `rect` */
  valueAt(point: { x: number; y: number }): number
  /** Where a value sits along the track, as a fraction of its length */
  toFraction(value: number): number
  /** Where a range sits on the track, as fractions of its length, cut to the track. Null when it's off the track. */
  getPlacement(range: RangeValue): { offset: number; size: number } | null
}

/**
 * Maps values to positions on a track that shows `min` to `max`. Changing them zooms and pans.
 */
export function createRangeScale(options: RangeScaleOptions): RangeScale {
  const { min, max, rect, orientation = "horizontal", dir = "ltr" } = options
  const length = Math.max(Number.EPSILON, max - min)

  const getOffset = (point: { x: number; y: number }) => {
    if (!rect) return 0
    if (orientation === "vertical") return (point.y - rect.top) / rect.height
    return dir === "rtl" ? (rect.left + rect.width - point.x) / rect.width : (point.x - rect.left) / rect.width
  }

  return {
    valueAt: (point) => min + getOffset(point) * length,
    toFraction: (value) => (value - min) / length,
    getPlacement(range) {
      const start = Math.max(range.start, min)
      const end = Math.min(range.end, max)
      if (end <= start) return null
      return { offset: (start - min) / length, size: (end - start) / length }
    },
  }
}
