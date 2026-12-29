import { describe, expect, test } from "vitest"
import { getLastAngle, mirrorAngle, moveAngle, snapAngleToStep } from "../../src/geometry"

describe("snapAngleToStep", () => {
  test("stays on a step that doesn't divide 360 evenly", () => {
    expect(snapAngleToStep(359, 100)).toBe(300)
    expect(snapAngleToStep(359, 7)).toBe(357)
  })

  test("snaps to the nearest step (not the ceiling step)", () => {
    // regression: previously always rounded up (Math.ceil), biasing the value upward
    expect(snapAngleToStep(12, 5)).toBe(10) // 2.4 → 2, not 3
    expect(snapAngleToStep(13, 5)).toBe(15)
    expect(snapAngleToStep(45.2, 1)).toBe(45) // not 46
    expect(snapAngleToStep(45.7, 1)).toBe(46)
    expect(snapAngleToStep(40, 30)).toBe(30) // 1.33 → 1
    expect(snapAngleToStep(50, 30)).toBe(60) // 1.67 → 2
  })

  test("wraps within [0, 360) so the control is circular", () => {
    expect(snapAngleToStep(360, 1)).toBe(0)
    expect(snapAngleToStep(359.6, 1)).toBe(0) // rounds to 360 → wraps to 0
    expect(snapAngleToStep(358, 5)).toBe(0) // 71.6 → 72 → 360 → 0 (never out-of-range 360)
    expect(snapAngleToStep(-5, 1)).toBe(355) // relative drag past 0° wraps instead of sticking
  })

  test("keeps a fractional step free of float noise", () => {
    expect(snapAngleToStep(120.26, 0.01)).toBe(120.26)
    expect(snapAngleToStep(33.33, 0.01)).toBe(33.33)
    expect(snapAngleToStep(-0.01, 0.01)).toBe(359.99)
  })

  test("passes through exact step values unchanged", () => {
    expect(snapAngleToStep(0, 1)).toBe(0)
    expect(snapAngleToStep(90, 1)).toBe(90)
    expect(snapAngleToStep(180, 5)).toBe(180)
  })
})

describe("getLastAngle", () => {
  test("is the highest step below 360", () => {
    expect(getLastAngle(1)).toBe(359)
    expect(getLastAngle(45)).toBe(315)
    expect(getLastAngle(7)).toBe(357)
    expect(getLastAngle(100)).toBe(300)
    expect(getLastAngle(0.01)).toBe(359.99)
  })
})

describe("moveAngle", () => {
  test("snaps to the nearest step", () => {
    expect(moveAngle({ value: 13, delta: 10, step: 10 })).toBe(20)
    expect(moveAngle({ value: 17, delta: 10, step: 10 })).toBe(30)
    expect(moveAngle({ value: 0.2, delta: 0.1, step: 0.1 })).toBe(0.3)
  })

  test("wraps around the top", () => {
    expect(moveAngle({ value: 359, delta: 1, step: 1 })).toBe(0)
    expect(moveAngle({ value: 0, delta: -1, step: 1 })).toBe(359)
    expect(moveAngle({ value: 300, delta: 100, step: 100 })).toBe(0)
    expect(moveAngle({ value: 0, delta: -100, step: 100 })).toBe(300)
  })
})

describe("mirrorAngle", () => {
  test("counts the angle the other way around", () => {
    expect(mirrorAngle(90)).toBe(270)
    expect(mirrorAngle(0)).toBe(0)
  })
})
