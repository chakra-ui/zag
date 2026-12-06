import { describe, expect, test } from "vitest"
import { getFlingDistance } from "../src/utils/fling"

describe("fling", () => {
  test("stays put when released still", () => {
    expect(getFlingDistance(0, 36)).toBeCloseTo(0)
  })

  test("carries down the list when dragged up", () => {
    expect(getFlingDistance(-0.72, 36)).toBeCloseTo(6.67, 1)
  })

  test("carries up the list when dragged down", () => {
    expect(getFlingDistance(0.72, 36)).toBeCloseTo(-6.67, 1)
  })

  test("caps the speed of a hard flick", () => {
    expect(getFlingDistance(-10, 36)).toBe(15)
  })
})
