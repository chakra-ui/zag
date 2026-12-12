import { getClosestSnapIndex } from "@zag-js/dom-query/scroll-snap"

// Subpixel layout keeps a resting position a hair off its snap point
const EPSILON = 0.001

/** Laps from the real slides: 0 on them, 1 a lap past the end, -1 a lap before the start. `length` is signed (RTL) */
export const getLapOffset = (position: number, start: number, length: number) =>
  Math.floor((position - start) / length + EPSILON)

const getCopies = (target: number, length: number, snapPoints: number[]) =>
  [target - length, target, target + length].filter((copy) => snapPoints.some((point) => Math.abs(point - copy) < 1))

const getNearest = (list: number[], position: number) =>
  list.reduce((a, b) => (Math.abs(b - position) < Math.abs(a - position) ? b : a))

/**
 * The copy of `target` to scroll to, and a lap to jump first. Moving `dir` (1 next, -1 previous), the copy must lie
 * ahead, so the track never turns back. Clicks faster than the track moves can run out of copies ahead; the jump
 * moves the track a lap back first, which looks the same. Without a direction, the nearest copy.
 */
export function getLoopTarget(target: number, position: number, length: number, snapPoints: number[], dir: number) {
  const copies = getCopies(target, length, snapPoints)
  if (!copies.length) return { target, jump: 0 }
  if (!dir) return { target: getNearest(copies, position), jump: 0 }

  const forward = Math.sign(length) * dir
  const ahead = (from: number) => copies.filter((copy) => (copy - from) * forward > 1)

  let jump = 0
  let list = ahead(position)
  if (!list.length) {
    jump = -dir * length
    list = ahead(position + jump)
  }
  if (!list.length) return { target: getNearest(copies, position), jump: 0 }
  return { target: getNearest(list, position + jump), jump }
}

/** The page nearest `position` once it's mapped onto the real slides; past the last page wraps to the first */
export function getClosestLoopPage(pageSnapPoints: number[], position: number, length: number) {
  const start = pageSnapPoints[0]
  const real = position - getLapOffset(position, start, length) * length
  const index = getClosestSnapIndex([...pageSnapPoints, start + length], real)
  return index === pageSnapPoints.length ? 0 : index
}
