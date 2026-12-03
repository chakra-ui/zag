import type { Point, Rect, RectSide } from "./types"

export function closestSideToPoint(ref: Rect, p: Point): RectSide {
  const { x, y } = p

  const dl = x - ref.minX
  const dr = ref.maxX - x
  const dt = y - ref.minY
  const db = ref.maxY - y

  let closest = dl
  let side: RectSide = "left"

  if (dr < closest) {
    closest = dr
    side = "right"
  }
  if (dt < closest) {
    closest = dt
    side = "top"
  }
  if (db < closest) {
    side = "bottom"
  }

  return side
}
