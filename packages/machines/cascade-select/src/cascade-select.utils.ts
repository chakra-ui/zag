import type { TreeCollection } from "@zag-js/collection"
import {
  isPointInPolygon,
  type Point,
  createPoint,
  createRect,
  getRectCorners,
  closestSideToPoint,
} from "@zag-js/rect-utils"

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

  // Get target rect corners
  const targetPoints = domRectToPoints(targetRect)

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

function domRectToPoints(rect: DOMRect): Point[] {
  // Convert DOMRect to our Rect type and use the utility function
  const rectObj = createRect({
    x: rect.left,
    y: rect.top,
    width: rect.width,
    height: rect.height,
  })

  const corners = getRectCorners(rectObj)
  // Convert the corner object to an array in the order we need
  return [corners.top, corners.right, corners.bottom, corners.left]
}

// Simplified convex hull algorithm (Andrew's algorithm)
function getConvexHull(points: Point[]): Point[] {
  if (points.length <= 1) return points.slice()

  // Sort points lexicographically
  const sortedPoints = points.slice().sort((a, b) => {
    if (a.x !== b.x) return a.x - b.x
    return a.y - b.y
  })

  // Build lower hull
  const lower: Point[] = []
  for (const point of sortedPoints) {
    while (lower.length >= 2 && crossProduct(lower[lower.length - 2], lower[lower.length - 1], point) <= 0) {
      lower.pop()
    }
    lower.push(point)
  }

  // Build upper hull
  const upper: Point[] = []
  for (let i = sortedPoints.length - 1; i >= 0; i--) {
    const point = sortedPoints[i]
    while (upper.length >= 2 && crossProduct(upper[upper.length - 2], upper[upper.length - 1], point) <= 0) {
      upper.pop()
    }
    upper.push(point)
  }

  // Remove last point of each half because it's repeated at the beginning of the other half
  lower.pop()
  upper.pop()

  return lower.concat(upper)
}

function crossProduct(o: Point, a: Point, b: Point): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
}

/** The path up to its first disabled item */
function getEnabledPath(collection: TreeCollection<any>, path: string[]): string[] {
  const end = path.findIndex((_, index) => {
    const node = collection.at(collection.getIndexPath(path.slice(0, index + 1)))
    return node != null && collection.getNodeDisabled(node)
  })
  return end === -1 ? path : path.slice(0, end)
}

/** The most recent selection that's enabled, or else the enabled part of the most recent one */
export function getInitialHighlight(collection: TreeCollection<any>, value: string[][]): string[] {
  const enabled = value.findLast((path) => getEnabledPath(collection, path).length === path.length)
  return enabled ?? getEnabledPath(collection, value[value.length - 1] ?? [])
}

/** The items along each selected path, leaving out paths that aren't in the collection */
export function getSelectedItems(collection: TreeCollection<any>, value: string[][]): any[][] {
  const indexPaths = value.map((path) => collection.getIndexPath(path))
  return indexPaths
    .filter((indexPath, index) => indexPath.length === value[index].length)
    .map((indexPath) => indexPath.map((_, depth) => collection.at(indexPath.slice(0, depth + 1))))
}
