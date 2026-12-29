import { describe, expect, test } from "vitest"
import { clampAngle, getDisplayAngle } from "../src/angle-slider.utils"

describe("@zag-js/angle-slider utils", () => {
  test("clampAngle clamps to [0, 359]", () => {
    expect(clampAngle(400)).toBe(359)
    expect(clampAngle(-10)).toBe(0)
    expect(clampAngle(123)).toBe(123)
  })

  test("getDisplayAngle mirrors the angle in RTL", () => {
    expect(getDisplayAngle(90, "ltr")).toBe(90)
    expect(getDisplayAngle(90, "rtl")).toBe(270)
    expect(getDisplayAngle(0, "rtl")).toBe(0)
  })
})
