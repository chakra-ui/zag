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

  test("moves off a disabled row", () => {
    expect(getNearestEnabledRow(collection, 1)).toBe(2)
  })
})
