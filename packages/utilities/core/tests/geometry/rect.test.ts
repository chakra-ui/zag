import { describe, expect, test } from "vitest"
import { closestSideToPoint, containsPoint, createRect, distanceFromPoint, getRectCorners } from "../../src/geometry"

const rect = createRect({ x: 0, y: 0, width: 10, height: 50 })

describe("geometry / rect", () => {
  test("derives bounds and center", () => {
    expect(rect).toMatchObject({ minX: 0, maxX: 10, minY: 0, maxY: 50, midX: 5, midY: 25 })
    expect(rect.center).toEqual({ x: 5, y: 25 })
  })

  test("returns the corners", () => {
    expect(getRectCorners(rect)).toEqual({
      topLeft: { x: 0, y: 0 },
      topRight: { x: 10, y: 0 },
      bottomRight: { x: 10, y: 50 },
      bottomLeft: { x: 0, y: 50 },
    })
  })
})

describe("geometry / point", () => {
  test("contains a point on the edge", () => {
    expect(containsPoint(rect, { x: 10, y: 25 })).toBe(true)
  })

  test("doesn't contain a point outside", () => {
    expect(containsPoint(rect, { x: 11, y: 25 })).toBe(false)
  })

  test("measures the distance from a point outside", () => {
    expect(distanceFromPoint(rect, { x: 13, y: 54 })).toEqual({ x: 3, y: 4, value: 5 })
  })

  test("finds the side nearest a point inside", () => {
    expect(closestSideToPoint(rect, { x: 9, y: 25 })).toBe("right")
  })
})
