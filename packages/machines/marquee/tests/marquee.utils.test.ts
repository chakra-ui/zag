import { describe, expect, test } from "vitest"
import { calculateDuration } from "../src/marquee.utils"

// Each copy translates 100% of its own size, so the distance is always the content size
describe("@zag-js/marquee utils", () => {
  describe("calculateDuration", () => {
    test("uses content size when content is smaller than the viewport", () => {
      expect(calculateDuration(100, 100)).toBe(1)
    })

    test("uses content size when content is larger than the viewport", () => {
      expect(calculateDuration(1000, 100)).toBe(10)
    })

    test("clamps a zero speed", () => {
      expect(calculateDuration(100, 0)).toBe(100_000)
    })
  })
})
