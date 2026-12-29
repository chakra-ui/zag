import { describe, expect, test } from "vitest"
import { getDisplayAngle } from "../src/angle-slider.utils"

describe("@zag-js/angle-slider utils", () => {
  test("getDisplayAngle mirrors the angle in RTL", () => {
    expect(getDisplayAngle(90, "ltr")).toBe(90)
    expect(getDisplayAngle(90, "rtl")).toBe(270)
    expect(getDisplayAngle(0, "rtl")).toBe(0)
  })
})
