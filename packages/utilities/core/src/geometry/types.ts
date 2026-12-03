/* -----------------------------------------------------------------------------
 * Basic
 * -----------------------------------------------------------------------------*/

export interface Point {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export interface Bounds {
  minX: number
  midX: number
  maxX: number
  minY: number
  midY: number
  maxY: number
}

export interface RectInit extends Point, Size {}

export interface Rect extends Point, Size, Bounds {
  center: Point
}

/* -----------------------------------------------------------------------------
 * Side
 * -----------------------------------------------------------------------------*/

export type RectSide = "top" | "right" | "bottom" | "left"
