import type { Point, RectInit } from "./types"

/** Whether `p` is inside `r`, edges included, with `r` grown by `padding` on every side. */
export function containsPoint(r: RectInit, p: Point, padding = 0): boolean {
  return (
    p.x >= r.x - padding && p.x <= r.x + r.width + padding && p.y >= r.y - padding && p.y <= r.y + r.height + padding
  )
}
