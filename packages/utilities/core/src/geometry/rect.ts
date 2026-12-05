import type { Point, Rect, RectInit, Size } from "./types"

/* -----------------------------------------------------------------------------
 * Point
 * -----------------------------------------------------------------------------*/

export const ZERO_POINT: Point = Object.freeze({ x: 0, y: 0 })

export const createPoint = (x: number, y: number) => ({ x, y })

export const subtractPoints = (a: Point, b: Point | null) => {
  if (!b) return a
  return createPoint(a.x - b.x, a.y - b.y)
}

export const addPoints = (a: Point, b: Point) => createPoint(a.x + b.x, a.y + b.y)

export const getMidpoint = (a: Point, b: Point, offset?: Point): Point => ({
  x: (a.x + b.x) / 2 - (offset?.x ?? 0),
  y: (a.y + b.y) / 2 - (offset?.y ?? 0),
})

/* -----------------------------------------------------------------------------
 * Rect
 * -----------------------------------------------------------------------------*/

export function createRect(r: RectInit): Rect {
  const { x, y, width, height } = r
  const midX = x + width / 2
  const midY = y + height / 2
  return {
    x,
    y,
    width,
    height,
    minX: x,
    minY: y,
    maxX: x + width,
    maxY: y + height,
    midX,
    midY,
    center: createPoint(midX, midY),
  }
}

export function getRectCorners(v: Rect) {
  return {
    topLeft: createPoint(v.minX, v.minY),
    topRight: createPoint(v.maxX, v.minY),
    bottomRight: createPoint(v.maxX, v.maxY),
    bottomLeft: createPoint(v.minX, v.maxY),
  }
}

export const getCenterPoint = (rect: RectInit): Point => ({
  x: rect.x + rect.width / 2,
  y: rect.y + rect.height / 2,
})

export const isVisibleSize = (size: Size): boolean => size.width > 0 && size.height > 0

export const scaleSize = (size: Size, factor: number): Size => ({
  width: size.width * factor,
  height: size.height * factor,
})

/** The largest size with `ratio` (width / height) that fits inside `container`, like `object-fit: contain`. */
export function containSize(ratio: number, container: Size): Size {
  if (container.width / container.height > ratio) return { width: container.height * ratio, height: container.height }
  return { width: container.width, height: container.width / ratio }
}

/** The smallest axis-aligned box around `points`. */
export function getPointsBounds(points: Point[]): RectInit {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const { x, y } of points) {
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
}

export const scaleRect = (rect: RectInit, scale: Point): RectInit => ({
  x: rect.x * scale.x,
  y: rect.y * scale.y,
  width: rect.width * scale.x,
  height: rect.height * scale.y,
})

export const roundRect = (rect: RectInit): RectInit => ({
  x: Math.round(rect.x),
  y: Math.round(rect.y),
  width: Math.round(rect.width),
  height: Math.round(rect.height),
})
