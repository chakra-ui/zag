import { createPoint, createRect, getRectCorners } from "./rect"
import type { Point, RectInit } from "./types"

export function getElementPolygon(rectValue: RectInit, placement: string) {
  const rect = createRect(rectValue)
  const { topLeft, topRight, bottomRight, bottomLeft } = getRectCorners(rect)
  const [base] = placement.split("-")

  return {
    top: [bottomLeft, topLeft, topRight, bottomRight],
    right: [topLeft, topRight, bottomRight, bottomLeft],
    bottom: [topLeft, bottomLeft, bottomRight, topRight],
    left: [topRight, topLeft, bottomLeft, bottomRight],
  }[base]
}

/** Ray casting. Points exactly on an edge fall either way. */
export function isPointInPolygon(polygon: Point[], point: Point) {
  if (polygon.length < 3) return false
  const { x, y } = point
  let c = false

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x
    const yi = polygon[i].y
    const xj = polygon[j].x
    const yj = polygon[j].y

    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      c = !c
    }
  }
  return c
}

/** The corners of a rect in hull order (clockwise from the top-left), grown by `padding` on every side. */
export function getRectPolygon(rect: RectInit, padding = 0): Point[] {
  const minX = rect.x - padding
  const minY = rect.y - padding
  const maxX = rect.x + rect.width + padding
  const maxY = rect.y + rect.height + padding
  return [createPoint(minX, minY), createPoint(maxX, minY), createPoint(maxX, maxY), createPoint(minX, maxY)]
}

/** Andrew's monotone chain. Returns `[]` rather than a degenerate shape that silently tests as empty. */
export function getConvexHull(points: Point[]): Point[] {
  if (points.length < 3) return []

  const sorted = points.slice().sort((a, b) => (a.x !== b.x ? a.x - b.x : a.y - b.y))

  const lower: Point[] = []
  for (const point of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], point) <= 0) lower.pop()
    lower.push(point)
  }

  const upper: Point[] = []
  for (let i = sorted.length - 1; i >= 0; i--) {
    const point = sorted[i]
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], point) <= 0) upper.pop()
    upper.push(point)
  }

  lower.pop()
  upper.pop()

  const hull = lower.concat(upper)
  return hull.length < 3 ? [] : hull
}

function cross(o: Point, a: Point, b: Point): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
}
