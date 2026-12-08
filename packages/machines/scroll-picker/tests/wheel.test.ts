import { describe, expect, test } from "vitest"
import { isVerticalWheel } from "../src/utils/wheel"

describe("wheel / isVerticalWheel", () => {
  test("a wheel down the list scrolls it", () => {
    expect(isVerticalWheel({ deltaX: 0, deltaY: 40, shiftKey: false })).toBe(true)
  })

  test("a wheel across the list doesn't", () => {
    expect(isVerticalWheel({ deltaX: 40, deltaY: 0, shiftKey: false })).toBe(false)
  })

  test("a Shift+wheel sent as deltaY, as Chromium does off macOS, doesn't", () => {
    expect(isVerticalWheel({ deltaX: 0, deltaY: 40, shiftKey: true })).toBe(false)
  })
})
