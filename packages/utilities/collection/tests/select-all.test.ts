import { describe, expect, test } from "vitest"
import { exceedsMaxSelected } from "../src"

describe("exceedsMaxSelected", () => {
  test("allows any selection without a max", () => {
    expect(exceedsMaxSelected(["a"], ["a", "b", "c"], undefined)).toBe(false)
  })

  test("allows adding up to the max", () => {
    expect(exceedsMaxSelected(["a"], ["a", "b"], 2)).toBe(false)
  })

  test("blocks adding past the max", () => {
    expect(exceedsMaxSelected(["a", "b"], ["a", "b", "c"], 2)).toBe(true)
  })

  test("allows removing when over the max", () => {
    expect(exceedsMaxSelected(["a", "b", "c"], ["a", "b"], 1)).toBe(false)
  })
})
