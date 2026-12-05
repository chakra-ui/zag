import { describe, expect, test } from "vitest"
import { containsPoint, getConvexHull, getRectPolygon, isPointInPolygon } from "../../src/geometry"

describe("geometry / getConvexHull", () => {
  test("drops collinear points, keeping the hull minimal", () => {
    const square = [
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
    ]
    expect(getConvexHull(square)).toHaveLength(4)
  })

  test("returns [] for fewer than three points", () => {
    expect(
      getConvexHull([
        { x: 0, y: 0 },
        { x: 10, y: 10 },
      ]),
    ).toEqual([])
  })

  test("returns [] for identical points", () => {
    expect(
      getConvexHull([
        { x: 5, y: 5 },
        { x: 5, y: 5 },
        { x: 5, y: 5 },
        { x: 5, y: 5 },
      ]),
    ).toEqual([])
  })

  test("returns [] for collinear points", () => {
    expect(
      getConvexHull([
        { x: 0, y: 50 },
        { x: 50, y: 50 },
        { x: 100, y: 50 },
      ]),
    ).toEqual([])
  })
})

describe("geometry / getRectPolygon", () => {
  test("lists the corners clockwise from the top-left", () => {
    expect(getRectPolygon({ x: 0, y: 0, width: 10, height: 5 })).toEqual([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 5 },
      { x: 0, y: 5 },
    ])
  })

  test("grows by the padding on every side", () => {
    expect(getRectPolygon({ x: 0, y: 0, width: 10, height: 5 }, 2)[0]).toEqual({ x: -2, y: -2 })
    expect(getRectPolygon({ x: 0, y: 0, width: 10, height: 5 }, 2)[2]).toEqual({ x: 12, y: 7 })
  })
})

describe("geometry / isPointInPolygon", () => {
  test("is false for a polygon with fewer than three points", () => {
    expect(
      isPointInPolygon(
        [
          { x: 0, y: 0 },
          { x: 10, y: 10 },
        ],
        { x: 5, y: 5 },
      ),
    ).toBe(false)
  })
})

describe("geometry / containsPoint", () => {
  const trigger = { x: 200, y: 100, width: 70, height: 18 }

  test("respects padding", () => {
    expect(containsPoint(trigger, { x: 196, y: 108 })).toBe(false)
    expect(containsPoint(trigger, { x: 196, y: 108 }, 8)).toBe(true)
  })
})
