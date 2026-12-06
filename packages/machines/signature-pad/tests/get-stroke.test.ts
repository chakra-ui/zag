import { describe, expect, test } from "vitest"
import { getStroke } from "../src/get-stroke"

const line = Array.from({ length: 20 }, (_, i) => ({ x: i * 10, y: 50 }))

function getHeight(outline: [number, number][]) {
  const ys = outline.map(([, y]) => y)
  return Math.max(...ys) - Math.min(...ys)
}

describe("@zag-js/signature-pad getStroke", () => {
  test("returns nothing without points", () => {
    expect(getStroke([], { size: 4 })).toEqual([])
  })

  test("draws a dot for a single point", () => {
    const outline = getStroke([{ x: 10, y: 10 }], { size: 4 })

    const distances = outline.map(([x, y]) => Math.hypot(x - 10, y - 10))

    expect(Math.min(...distances)).toBeCloseTo(2)
    expect(Math.max(...distances)).toBeCloseTo(2)
  })

  test("draws a line as wide as the size without thinning", () => {
    const outline = getStroke(line, { size: 6, thinning: 0 })

    expect(getHeight(outline)).toBeCloseTo(6)
  })

  test("draws harder pressure wider", () => {
    const light = getStroke(
      line.map((point) => ({ ...point, pressure: 0.2 })),
      { size: 6, thinning: 0.7 },
    )
    const firm = getStroke(
      line.map((point) => ({ ...point, pressure: 0.9 })),
      { size: 6, thinning: 0.7 },
    )

    expect(getHeight(firm)).toBeGreaterThan(getHeight(light))
  })

  test("rounds both ends of a line", () => {
    const outline = getStroke(line, { size: 6, thinning: 0 })
    const xs = outline.map(([x]) => x)

    expect(Math.min(...xs)).toBeLessThan(0)
    expect(Math.max(...xs)).toBeGreaterThan(line[line.length - 1].x - 30)
  })
})
