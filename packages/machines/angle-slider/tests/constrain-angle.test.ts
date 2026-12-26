import { describe, expect, test } from "vitest"
import { constrainAngle } from "../src/angle-slider.utils"

describe("@zag-js/angle-slider constrainAngle", () => {
  test("snaps to the nearest step", () => {
    expect(constrainAngle(1, 15)).toBe(0)
    expect(constrainAngle(8, 15)).toBe(15)
    expect(constrainAngle(46, 45)).toBe(45)
    expect(constrainAngle(33.334, 0.01)).toBe(33.33)
  })

  test("wraps to 0 at the end of the circle", () => {
    expect(constrainAngle(350, 45)).toBe(0)
    expect(constrainAngle(359.8, 1)).toBe(0)
  })

  test("reaches the last step", () => {
    expect(constrainAngle(359, 1)).toBe(359)
    expect(constrainAngle(358, 7)).toBe(357)
  })

  test("wraps an angle below 0", () => {
    expect(constrainAngle(-5, 1)).toBe(355)
  })
})
