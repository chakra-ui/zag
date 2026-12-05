import { describe, expect, test } from "vitest"
import {
  applyMatrix,
  composeMatrix,
  containSize,
  getCropMatrix,
  getPointsBounds,
  getTransformedBounds,
  invertMatrix,
  rotateMatrix,
  scaleMatrix,
  toCssMatrix,
  translateMatrix,
} from "../../src/geometry"

// Cases marked "ported" come from transformation-matrix's specs (MIT).

// translateMatrix(40, 40) scaleMatrix(2) translateMatrix(-40, -40)
const zoomAt40 = { a: 2, b: 0, c: 0, d: 2, e: -40, f: -40 }

function expectPoint(actual: { x: number; y: number }, x: number, y: number) {
  expect(actual.x).toBeCloseTo(x, 5)
  expect(actual.y).toBeCloseTo(y, 5)
}

describe("matrix / building", () => {
  test("an empty composeMatrix leaves a point alone (ported)", () => {
    expect(applyMatrix(composeMatrix(), { x: 3, y: 4 })).toEqual({ x: 3, y: 4 })
  })

  test("translateMatrix moves a point", () => {
    expect(translateMatrix(10, -5)).toEqual({ a: 1, b: 0, c: 0, d: 1, e: 10, f: -5 })
    expect(applyMatrix(translateMatrix(10, -5), { x: 1, y: 1 })).toEqual({ x: 11, y: -4 })
  })

  test("scaleMatrix uses sx for both axes by default (ported)", () => {
    expect(scaleMatrix(20, 40)).toEqual({ a: 20, b: 0, c: 0, d: 40, e: 0, f: 0 })
    expect(applyMatrix(scaleMatrix(20, 40), { x: 50, y: 80 })).toEqual({ x: 1000, y: 3200 })
    expect(applyMatrix(scaleMatrix(20), { x: 50, y: 80 })).toEqual({ x: 1000, y: 1600 })
  })

  test("scaleMatrix about an origin (ported)", () => {
    const m = scaleMatrix(2, 2, { x: 50, y: 50 })
    expect(m).toEqual({ a: 2, b: 0, c: 0, d: 2, e: -50, f: -50 })
    expect(applyMatrix(m, { x: 0, y: 0 })).toEqual({ x: -50, y: -50 })
    expect(applyMatrix(m, { x: 100, y: 100 })).toEqual({ x: 150, y: 150 })
  })

  test("rotateMatrix turns clockwise on screen, in degrees (ported)", () => {
    expectPoint(applyMatrix(rotateMatrix(90), { x: 50, y: 80 }), -80, 50)
  })

  test("rotateMatrix about an origin (ported)", () => {
    expectPoint(applyMatrix(rotateMatrix(90, { x: 50, y: 20 }), { x: 100, y: 40 }), 30, 70)
  })

  test("quarter turns are exact, with no floating-point dust", () => {
    expect(applyMatrix(rotateMatrix(90), { x: 10, y: 0 })).toEqual({ x: 0, y: 10 })
    expect(applyMatrix(rotateMatrix(180), { x: 10, y: 0 })).toEqual({ x: -10, y: 0 })
    expect(applyMatrix(rotateMatrix(-90), { x: 10, y: 0 })).toEqual({ x: 0, y: -10 })
    expect(applyMatrix(rotateMatrix(450), { x: 10, y: 0 })).toEqual({ x: 0, y: 10 })
  })

  test("rotateMatrix handles any angle", () => {
    expectPoint(applyMatrix(rotateMatrix(45), { x: 10, y: 0 }), Math.SQRT1_2 * 10, Math.SQRT1_2 * 10)
  })
})

describe("matrix / composeMatrix", () => {
  test("with no matrices, gives the identity", () => {
    expect(composeMatrix()).toEqual({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 })
  })

  test("with one matrix, gives it back (ported)", () => {
    expect(composeMatrix(translateMatrix(40, 40))).toEqual(translateMatrix(40, 40))
  })

  test("multiplies left to right, as in CSS (ported)", () => {
    expect(composeMatrix(translateMatrix(40, 40), scaleMatrix(2))).toEqual({ a: 2, b: 0, c: 0, d: 2, e: 40, f: 40 })
    expect(composeMatrix(translateMatrix(40, 40), scaleMatrix(2), translateMatrix(-40, -40))).toEqual(zoomAt40)
  })

  test("the last matrix applies to the point first", () => {
    // scale, then move: (5, 0) → (10, 0) → (110, 0)
    expect(applyMatrix(composeMatrix(translateMatrix(100, 0), scaleMatrix(2)), { x: 5, y: 0 })).toEqual({
      x: 110,
      y: 0,
    })
    // move, then scale: (5, 0) → (105, 0) → (210, 0)
    expect(applyMatrix(composeMatrix(scaleMatrix(2), translateMatrix(100, 0)), { x: 5, y: 0 })).toEqual({
      x: 210,
      y: 0,
    })
  })
})

describe("matrix / applyMatrix", () => {
  test("applies a transform (ported)", () => {
    expect(applyMatrix(zoomAt40, { x: 30, y: 30 })).toEqual({ x: 20, y: 20 })
    expect(applyMatrix(zoomAt40, { x: 50, y: 50 })).toEqual({ x: 60, y: 60 })
  })
})

describe("matrix / invertMatrix", () => {
  test("gives the inverse (ported)", () => {
    const m = { a: 1, b: 4, c: 2, d: 5, e: 3, f: 6 }
    const inv = invertMatrix(m)!
    expect(inv.a).toBeCloseTo(-5 / 3)
    expect(inv.b).toBeCloseTo(4 / 3)
    expect(inv.c).toBeCloseTo(2 / 3)
    expect(inv.d).toBeCloseTo(-1 / 3)
    expect(inv.e).toBeCloseTo(1)
    expect(inv.f).toBeCloseTo(-2)
  })

  test("takes points back where they came from (ported)", () => {
    const inv = invertMatrix(zoomAt40)!
    expect(applyMatrix(inv, { x: 20, y: 20 })).toEqual({ x: 30, y: 30 })
    expect(applyMatrix(inv, { x: 60, y: 60 })).toEqual({ x: 50, y: 50 })
  })

  test("round-trips through rotation, scale and translation", () => {
    const m = composeMatrix(translateMatrix(12, -7), rotateMatrix(33), scaleMatrix(1.5, 0.5))
    const point = { x: 41, y: -9 }
    expectPoint(applyMatrix(invertMatrix(m)!, applyMatrix(m, point)), 41, -9)
  })

  test("gives null for a zero scale, which can't be undone", () => {
    expect(invertMatrix(scaleMatrix(0))).toBeNull()
    expect(invertMatrix(scaleMatrix(2, 0))).toBeNull()
  })
})

describe("matrix / bounds", () => {
  test("getPointsBounds wraps every point", () => {
    expect(
      getPointsBounds([
        { x: 3, y: -1 },
        { x: -2, y: 4 },
        { x: 0, y: 0 },
      ]),
    ).toEqual({ x: -2, y: -1, width: 5, height: 5 })
  })

  test("a quarter turn swaps width and height", () => {
    const rect = { x: 0, y: 0, width: 100, height: 40 }
    const m = rotateMatrix(90, { x: 50, y: 20 })
    expect(getTransformedBounds(m, rect)).toEqual({ x: 30, y: -30, width: 40, height: 100 })
  })

  test("a 45° turn grows the box to fit the corners", () => {
    const bounds = getTransformedBounds(rotateMatrix(45), { x: 0, y: 0, width: 10, height: 10 })
    expect(bounds.width).toBeCloseTo(10 * Math.SQRT2)
    expect(bounds.height).toBeCloseTo(10 * Math.SQRT2)
  })

  test("a flip keeps the box the same size", () => {
    expect(getTransformedBounds(scaleMatrix(-1, 1), { x: 10, y: 0, width: 20, height: 5 })).toEqual({
      x: -30,
      y: 0,
      width: 20,
      height: 5,
    })
  })
})

describe("matrix / getCropMatrix", () => {
  const size = { width: 100, height: 40 }
  const corners = (m: ReturnType<typeof getCropMatrix>) => [
    applyMatrix(m, { x: 0, y: 0 }),
    applyMatrix(m, { x: 100, y: 40 }),
  ]

  test("without a transform, crop space is the image", () => {
    expect(corners(getCropMatrix(size))).toEqual([
      { x: 0, y: 0 },
      { x: 100, y: 40 },
    ])
  })

  test("a quarter turn stands the image up, starting at (0, 0)", () => {
    // the top-left corner swings to the top-right
    expect(corners(getCropMatrix(size, { rotation: 90 }))).toEqual([
      { x: 40, y: 0 },
      { x: 0, y: 100 },
    ])
  })

  test("a flip mirrors the image in place", () => {
    expect(corners(getCropMatrix(size, { flipX: true }))).toEqual([
      { x: 100, y: 0 },
      { x: 0, y: 40 },
    ])
  })

  test("flips apply before the rotation", () => {
    expect(corners(getCropMatrix(size, { rotation: 90, flipX: true }))).toEqual([
      { x: 40, y: 100 },
      { x: 0, y: 0 },
    ])
  })

  test("any angle keeps the rotated image inside a box at (0, 0)", () => {
    const m = getCropMatrix(size, { rotation: 30 })
    const bounds = getTransformedBounds(m, { x: 0, y: 0, ...size })
    expect(bounds.x).toBeCloseTo(0)
    expect(bounds.y).toBeCloseTo(0)
  })
})

describe("matrix / css", () => {
  test("toCssMatrix matches the CSS matrix() order", () => {
    expect(toCssMatrix({ a: 1, b: 2, c: 3, d: 4, e: 5, f: 6 })).toBe("matrix(1, 2, 3, 4, 5, 6)")
  })
})

describe("geometry / containSize", () => {
  test("containSize fits a wide ratio by width", () => {
    expect(containSize(2, { width: 400, height: 300 })).toEqual({ width: 400, height: 200 })
  })

  test("containSize fits a tall ratio by height", () => {
    expect(containSize(0.5, { width: 400, height: 300 })).toEqual({ width: 150, height: 300 })
  })
})
