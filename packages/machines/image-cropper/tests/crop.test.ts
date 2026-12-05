import { describe, expect, test } from "vitest"
import { clampOffset, isValidRect } from "../src/image-cropper.utils"

describe("@zag-js/image-cropper crop utils", () => {
  test("clampOffset accounts for the rotated image bounds", () => {
    const result = clampOffset({
      zoom: 1,
      rotation: 90,
      viewportSize: { width: 600, height: 400 },
      offset: { x: 200, y: 200 },
    })

    expect(result).toEqual({ x: 0, y: 100 })
  })

  test("clampOffset keeps a fixed crop covered", () => {
    const result = clampOffset({
      zoom: 1.5,
      rotation: 0,
      viewportSize: { width: 600, height: 400 },
      offset: { x: 999, y: -999 },
      fixedCropArea: true,
      crop: { x: 100, y: 50, width: 200, height: 150 },
    })

    expect(result).toEqual({ x: 250, y: -300 })
  })

  test("isValidRect rejects non-finite values", () => {
    expect(isValidRect({ x: 0, y: 0, width: 100, height: 50 })).toBe(true)
    expect(isValidRect({ x: Number.NaN, y: 0, width: 100, height: 50 })).toBe(false)
    expect(isValidRect({ x: 0, y: 0, width: Infinity, height: 50 })).toBe(false)
  })
})
