import { getClosestSnapIndex } from "@zag-js/dom-query/scroll-snap"

// Subpixel layout keeps a resting position a hair off its snap point
const EPSILON = 0.001

/** Laps from the real slides: 0 on them, 1 a lap past the end, -1 a lap before the start */
export const getLapOffset = ({ position, start, length }: LapOffsetOptions) =>
  Math.floor((position - start) / length + EPSILON)

/**
 * The copy of `target` to scroll to, and a lap to jump first. With a `direction`, the copy lies ahead, so the track
 * never turns back. Quick clicks can run out of copies ahead; jumping a lap back first looks the same.
 */
export function getLoopTarget({ target, position, length, snapPoints, direction }: LoopTargetOptions): LoopTarget {
  const copies = [target - length, target, target + length].filter((copy) =>
    snapPoints.some((point) => Math.abs(point - copy) < 1),
  )
  if (!copies.length) return { target, jump: 0 }

  const nearest = { target: getNearest(copies, position), jump: 0 }
  if (!direction) return nearest

  const forward = Math.sign(length) * direction
  const getCopiesAhead = (from: number) => copies.filter((copy) => (copy - from) * forward > 1)

  const ahead = getCopiesAhead(position)
  if (ahead.length) return { target: getNearest(ahead, position), jump: 0 }

  const jump = -direction * length
  const aheadAfterJump = getCopiesAhead(position + jump)
  if (aheadAfterJump.length) return { target: getNearest(aheadAfterJump, position + jump), jump }

  return nearest
}

/** The page nearest `position` once it's mapped onto the real slides; past the last page wraps to the first */
export function getClosestLoopPage({ pageSnapPoints, position, length }: ClosestLoopPageOptions) {
  const start = pageSnapPoints[0]
  const realPosition = position - getLapOffset({ position, start, length }) * length

  const index = getClosestSnapIndex([...pageSnapPoints, start + length], realPosition)
  return index === pageSnapPoints.length ? 0 : index
}

const getNearest = (list: number[], position: number) =>
  list.reduce((a, b) => (Math.abs(b - position) < Math.abs(a - position) ? b : a))

/* -----------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------*/

interface LoopPosition {
  /** The scroll position */
  position: number
  /** One lap, from a slide to its copy. Negative in RTL */
  length: number
}

export interface LapOffsetOptions extends LoopPosition {
  /** Where the first real slide rests */
  start: number
}

export interface LoopTargetOptions extends LoopPosition {
  target: number
  /** Every snap point, copies included */
  snapPoints: number[]
  /** 1 next, -1 previous, 0 for the nearest copy */
  direction: number
}

export interface LoopTarget {
  target: number
  /** How far to move, unseen, before scrolling */
  jump: number
}

export interface ClosestLoopPageOptions extends LoopPosition {
  pageSnapPoints: number[]
}
