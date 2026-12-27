import { describe, expect, test } from "vitest"
import { assertThumbsFit, resolveValues } from "../src/slider.utils"

const limits = { min: 0, max: 100, step: 1, gap: 0 }

describe("slider / resolve values", () => {
  test("keeps values that already fit", () => {
    expect(resolveValues([60, 80], { ...limits, gap: 5 })).toEqual([60, 80])
  })

  test("sorts values passed out of order", () => {
    expect(resolveValues([80, 60], limits)).toEqual([60, 80])
  })

  test("clamps values to the bounds", () => {
    expect(resolveValues([-10, 120], limits)).toEqual([0, 100])
  })

  test("moves the later thumb up when two are too close", () => {
    expect(resolveValues([50, 52], { ...limits, gap: 5 })).toEqual([50, 55])
  })

  test("moves the earlier thumb down when there is no room before max", () => {
    expect(resolveValues([98, 99], { ...limits, gap: 5 })).toEqual([95, 100])
  })

  test("stays on a step when max is between steps", () => {
    expect(resolveValues([58, 60], { min: 0, max: 60, step: 7, gap: 7 })).toEqual([49, 56])
  })

  test("stays free of float noise with a decimal step", () => {
    expect(resolveValues([0.2, 0.2], { min: 0, max: 1, step: 0.1, gap: 0.1 })).toEqual([0.2, 0.3])
  })

  test("counts decimal steps from min", () => {
    expect(resolveValues([0.35], { min: 0.1, max: 1, step: 0.25, gap: 0 })).toEqual([0.35])
    expect(resolveValues([13.2], { min: 10.2, max: 20, step: 1.5, gap: 0 })).toEqual([13.2])
  })

  test("keeps large values exact", () => {
    const min = 1766000000123
    expect(resolveValues([min + 7, min + 9], { min, max: min + 1000, step: 1, gap: 1 })).toEqual([min + 7, min + 9])
  })

  test("stays in bounds when the thumbs can't all fit", () => {
    expect(resolveValues([0, 5, 10], { min: 0, max: 10, step: 1, gap: 8 })).toEqual([0, 2, 10])
  })

  test("rejects limits the thumbs can't fit in", () => {
    expect(() => assertThumbsFit(3, { min: 0, max: 10, step: 1, gap: 8 })).toThrow("values are invalid")
    expect(() => assertThumbsFit(2, { min: 0, max: 10, step: 1, gap: 8 })).not.toThrow()
  })
})
