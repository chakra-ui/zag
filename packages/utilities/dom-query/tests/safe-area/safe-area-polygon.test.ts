import { isPointInPolygon, type Point, type RectInit } from "@zag-js/utils/geometry"
import { describe, expect, test } from "vitest"
import { getSafeAreaPolygon, isMeasuredRect } from "../../src/safe-area"

const TRIGGER: RectInit = { x: 200, y: 100, width: 70, height: 18 }
const CONTENT: RectInit = { x: 150, y: 150, width: 280, height: 160 }
// where the pointer crossed out of the trigger's bottom edge
const EXIT: Point = { x: 235, y: 118 }

describe("isMeasuredRect", () => {
  test("rejects an unmeasured rect", () => {
    expect(isMeasuredRect({ x: 0, y: 0, width: 0, height: 0 })).toBe(false)
  })

  test("rejects a zero-height rect", () => {
    expect(isMeasuredRect({ x: 10, y: 10, width: 100, height: 0 })).toBe(false)
  })

  test("rejects a zero-width rect", () => {
    expect(isMeasuredRect({ x: 10, y: 10, width: 0, height: 100 })).toBe(false)
  })

  test("rejects a NaN rect", () => {
    expect(isMeasuredRect({ x: NaN, y: 0, width: 10, height: 10 })).toBe(false)
  })

  test("rejects null", () => {
    expect(isMeasuredRect(null)).toBe(false)
  })

  test("accepts a real rect", () => {
    expect(isMeasuredRect(TRIGGER)).toBe(true)
  })
})

describe("getSafeAreaPolygon", () => {
  test("spans the gap between the exit point and the content", () => {
    const hull = getSafeAreaPolygon({ exitPoint: EXIT, contentRect: CONTENT })
    expect(hull.length).toBeGreaterThanOrEqual(3)
    expect(isPointInPolygon(hull, { x: 235, y: 135 })).toBe(true)
  })

  test("is independent of winding order", () => {
    const hull = getSafeAreaPolygon({ exitPoint: EXIT, contentRect: CONTENT })
    const probe = { x: 235, y: 140 }
    expect(isPointInPolygon(hull, probe)).toBe(isPointInPolygon(hull.slice().reverse(), probe))
  })

  // Regression: getBoundingClientRect() reports 0,0,0,0 for hidden or unmeasured content.
  // Hulling that anchored the polygon at the viewport origin, so a point nowhere near either
  // element tested as inside and the overlay could never close.
  test("yields no safe area when the content is unmeasured", () => {
    const hull = getSafeAreaPolygon({ exitPoint: { x: 300, y: 310 }, contentRect: { x: 0, y: 0, width: 0, height: 0 } })
    expect(hull).toEqual([])
    expect(isPointInPolygon(hull, { x: 20, y: 20 })).toBe(false)
  })

  test("excludes a point moving away from the content", () => {
    const hull = getSafeAreaPolygon({ exitPoint: EXIT, contentRect: CONTENT })
    expect(isPointInPolygon(hull, { x: 235, y: 80 })).toBe(false)
  })

  test("works when the content sits above the exit point", () => {
    const hull = getSafeAreaPolygon({
      exitPoint: { x: 235, y: 300 },
      contentRect: { x: 150, y: 120, width: 280, height: 160 },
    })
    expect(isPointInPolygon(hull, { x: 235, y: 295 })).toBe(true)
    expect(isPointInPolygon(hull, { x: 235, y: 340 })).toBe(false)
  })
})

// Why the corridor is anchored at the exit point rather than hulling the whole trigger:
// a menu item's siblings sit directly above and below it, and a trigger in prose has text
// beside it. Hulling trigger-to-content flares sideways and swallows them.
describe("getSafeAreaPolygon / keeps neighbouring elements reachable", () => {
  const menuItemHull = () =>
    getSafeAreaPolygon({
      exitPoint: { x: 200, y: 216 },
      contentRect: { x: 210, y: 120, width: 200, height: 320 },
      padding: 5,
    })

  test("excludes the row above a menu item", () => {
    expect(isPointInPolygon(menuItemHull(), { x: 100, y: 180 })).toBe(false)
  })

  test("excludes the row below a menu item", () => {
    expect(isPointInPolygon(menuItemHull(), { x: 100, y: 245 })).toBe(false)
  })

  test("excludes text sitting beside an inline trigger", () => {
    // trigger 280..337 / y 40..69, card 159..459 / y 77..227, text at 387..442 on the trigger's row
    const hull = getSafeAreaPolygon({
      exitPoint: { x: 308, y: 69 },
      contentRect: { x: 159, y: 77, width: 300, height: 150 },
    })
    expect(isPointInPolygon(hull, { x: 414, y: 54 })).toBe(false)
  })

  test("still allows travel toward the content", () => {
    expect(isPointInPolygon(menuItemHull(), { x: 205, y: 215 })).toBe(true)
  })
})
