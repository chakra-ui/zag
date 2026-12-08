import { createListCollection } from "@zag-js/collection"
import { describe, expect, test } from "vitest"
import { getBoundaryRow, getNearestEnabledRow, stepRow } from "../src/utils/rows"

const collection = createListCollection({
  items: [
    { value: "a", label: "A" },
    { value: "b", label: "B", disabled: true },
    { value: "c", label: "C" },
    { value: "d", label: "D" },
  ],
  isItemDisabled: (item) => !!item.disabled,
})

describe("rows / stepRow", () => {
  test("skips disabled items", () => {
    expect(stepRow(collection, 0, 1)).toBe(2)
  })

  test("stops at the last row", () => {
    expect(stepRow(collection, 3, 1)).toBe(3)
  })

  test("stops at the first row", () => {
    expect(stepRow(collection, 0, -1)).toBe(0)
  })

  test("counts only enabled rows for a page step", () => {
    expect(stepRow(collection, 0, 2)).toBe(3)
  })
})

describe("rows / boundaries", () => {
  test("finds the first enabled row", () => {
    expect(getBoundaryRow(collection, "first")).toBe(0)
  })

  test("finds the last enabled row", () => {
    expect(getBoundaryRow(collection, "last")).toBe(3)
  })
})

const letters = (disabled: string[]) =>
  createListCollection({
    items: ["a", "b", "c", "d", "e"],
    isItemDisabled: (item) => disabled.includes(item),
  })

describe("rows / getNearestEnabledRow", () => {
  test("rounds to the nearest row", () => {
    expect(getNearestEnabledRow(letters([]), 1.4)).toBe(1)
    expect(getNearestEnabledRow(letters([]), 1.6)).toBe(2)
  })

  test("stays within the rows", () => {
    expect(getNearestEnabledRow(letters([]), -0.8)).toBe(0)
    expect(getNearestEnabledRow(letters([]), 7)).toBe(4)
  })

  test("skips a disabled row for the neighbor the position leans to", () => {
    expect(getNearestEnabledRow(letters(["c"]), 2.2)).toBe(3)
    expect(getNearestEnabledRow(letters(["c"]), 1.8)).toBe(1)
  })

  test("skips several disabled rows", () => {
    expect(getNearestEnabledRow(letters(["c", "d", "e"]), 4)).toBe(1)
  })

  test("is -1 when every row is disabled", () => {
    expect(getNearestEnabledRow(letters(["a", "b", "c", "d", "e"]), 1)).toBe(-1)
  })
})
