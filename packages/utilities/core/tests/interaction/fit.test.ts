import { describe, expect, test } from "vitest"
import { fitBox } from "../../src/interaction"

const boundary = { x: 0, y: 0, width: 400, height: 300 }

describe("fitBox", () => {
  test("leaves a box that already fits alone", () => {
    const box = { x: 10, y: 20, width: 100, height: 80 }
    expect(fitBox(box, { boundary, minSize: { width: 50, height: 50 } })).toEqual(box)
  })

  test("moves a box back inside when the boundary shrinks", () => {
    const box = { x: 350, y: 250, width: 100, height: 80 }
    expect(fitBox(box, { boundary })).toEqual({ x: 300, y: 220, width: 100, height: 80 })
  })

  test("shrinks a box bigger than the boundary, then places it at the start edge", () => {
    const box = { x: 100, y: 50, width: 600, height: 80 }
    expect(fitBox(box, { boundary })).toEqual({ x: 0, y: 50, width: 400, height: 80 })
  })

  test("applies the size limits", () => {
    const box = { x: 0, y: 0, width: 20, height: 280 }
    const rules = { minSize: { width: 60, height: 40 }, maxSize: { width: 300, height: 200 } }
    expect(fitBox(box, rules)).toEqual({ x: 0, y: 0, width: 60, height: 200 })
  })

  test("the minimum size wins over a smaller boundary", () => {
    const box = { x: 0, y: 0, width: 500, height: 100 }
    const small = { x: 0, y: 0, width: 200, height: 300 }
    expect(fitBox(box, { boundary: small, minSize: { width: 250, height: 0 } }).width).toBe(250)
  })

  test("keeps the aspect ratio while shrinking into the boundary", () => {
    const box = { x: 0, y: 0, width: 600, height: 300 }
    expect(fitBox(box, { boundary, aspectRatio: 2 })).toEqual({ x: 0, y: 0, width: 400, height: 200 })
  })

  test("fixes a broken ratio by shrinking inside the box, on either axis", () => {
    expect(fitBox({ x: 0, y: 0, width: 200, height: 120 }, { aspectRatio: 2 })).toEqual({
      x: 0,
      y: 0,
      width: 200,
      height: 100,
    })
    expect(fitBox({ x: 0, y: 0, width: 200, height: 50 }, { aspectRatio: 2 })).toEqual({
      x: 0,
      y: 0,
      width: 100,
      height: 50,
    })
  })

  test("with a ratio, the minimum size still wins", () => {
    const box = { x: 0, y: 0, width: 200, height: 10 }
    expect(fitBox(box, { aspectRatio: 2, minSize: { width: 40, height: 40 } })).toEqual({
      x: 0,
      y: 0,
      width: 80,
      height: 40,
    })
  })

  // from the image cropper's crop tests
  test("applies the ratio and keeps the box inside the boundary", () => {
    const box = { x: 450, y: -20, width: 200, height: 50 }
    const rules = {
      boundary: { x: 0, y: 0, width: 500, height: 300 },
      minSize: { width: 40, height: 40 },
      aspectRatio: 2,
    }
    expect(fitBox(box, rules)).toEqual({ x: 400, y: 0, width: 100, height: 50 })
  })

  test("without a boundary, keeps the position", () => {
    const box = { x: -50, y: 900, width: 10, height: 10 }
    expect(fitBox(box, { minSize: { width: 20, height: 20 } })).toEqual({ x: -50, y: 900, width: 20, height: 20 })
  })
})
