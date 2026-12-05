import {
  closestSideToPoint,
  createPoint,
  createRect,
  getConvexHull,
  getRectPolygon,
  isPointInPolygon,
  type Point,
} from "@zag-js/utils/geometry"

export interface GraceAreaOptions {
  padding?: number
}

export function createGraceArea(
  exitPoint: Point,
  triggerRect: DOMRect,
  targetRect: DOMRect,
  options: GraceAreaOptions = {},
): Point[] {
  const { padding = 5 } = options

  // Determine the exit side based on the exit point relative to the trigger
  const triggerRectObj = createRect({
    x: triggerRect.left,
    y: triggerRect.top,
    width: triggerRect.width,
    height: triggerRect.height,
  })
  const exitSide = closestSideToPoint(triggerRectObj, exitPoint)

  // Create padded exit points
  const paddedExitPoints = getPaddedExitPoints(exitPoint, exitSide, padding)

  const targetPoints = getRectPolygon({
    x: targetRect.left,
    y: targetRect.top,
    width: targetRect.width,
    height: targetRect.height,
  })

  // Create convex hull from padded exit points and target points
  return getConvexHull([...paddedExitPoints, ...targetPoints])
}

export function isPointerInGraceArea(point: Point, graceArea: Point[]): boolean {
  return isPointInPolygon(graceArea, point)
}

function getPaddedExitPoints(exitPoint: Point, exitSide: string, padding: number): Point[] {
  const { x, y } = exitPoint

  switch (exitSide) {
    case "top":
      return [createPoint(x - padding, y + padding), createPoint(x + padding, y + padding)]
    case "bottom":
      return [createPoint(x - padding, y - padding), createPoint(x + padding, y - padding)]
    case "left":
      return [createPoint(x + padding, y - padding), createPoint(x + padding, y + padding)]
    case "right":
      return [createPoint(x - padding, y - padding), createPoint(x - padding, y + padding)]
    default:
      return []
  }
}
