import type { RangeScale, RangeScaleOptions, RangeTicksOptions, TrackBox } from "./types"

const NICE_FACTORS = [1, 2, 5, 10]

/**
 * Maps values to positions on a track that shows `min` to `max`. Changing them zooms and pans.
 */
export function createRangeScale(options: RangeScaleOptions): RangeScale {
  const { min, max, rect, orientation = "horizontal", dir = "ltr" } = options
  const length = Math.max(Number.EPSILON, max - min)

  const getOffset = (point: { x: number; y: number }) => {
    if (!rect) return 0
    const size = orientation === "vertical" ? rect.height : rect.width
    if (!(size > 0)) return NaN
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

/** The values to label along a track, on the smallest step that keeps labels `minSpacing` apart */
export function getRangeTicks(options: RangeTicksOptions): number[] {
  const { min, max, size, minSpacing = 64 } = options
  const length = max - min
  if (!(length > 0) || !(size > 0)) return []

  const least = (minSpacing / size) * length
  const step = options.steps?.find((step) => step >= least) ?? getNiceStep(least)

  const ticks: number[] = []
  for (let tick = Math.ceil(min / step) * step; tick <= max; tick += step) {
    ticks.push(Number(tick.toPrecision(12)))
  }
  return ticks
}

function getNiceStep(least: number) {
  const power = 10 ** Math.floor(Math.log10(least))
  const factor = NICE_FACTORS.find((factor) => factor * power >= least) ?? 10
  return factor * power
}

/** The track under a point, or the nearest one past the first or last. Horizontal tracks are picked by y. */
export function getNearestTrack<T>(
  tracks: TrackBox<T>[],
  point: { x: number; y: number },
  orientation: "horizontal" | "vertical" = "horizontal",
): T | undefined {
  const horizontal = orientation === "horizontal"
  const at = horizontal ? point.y : point.x

  let nearest: T | undefined
  let distance = Infinity
  for (const { track, rect } of tracks) {
    const from = horizontal ? rect.top : rect.left
    const to = horizontal ? rect.bottom : rect.right
    const d = at < from ? from - at : at > to ? at - to : 0
    if (d === 0) return track
    if (d < distance) {
      nearest = track
      distance = d
    }
  }
  return nearest
}
