import { createListCollection } from "@zag-js/collection"
import { describe, expect, test } from "vitest"
import { getBoundaryRow, getNearestEnabledRow, getRowCount, getRowOf, shouldRecenter, stepRow } from "../src/utils/rows"

const collection = createListCollection({
  items: [
    { value: "a", label: "A" },
    { value: "b", label: "B", disabled: true },
    { value: "c", label: "C" },
    { value: "d", label: "D" },
  ],
  isItemDisabled: (item) => !!item.disabled,
})

const flat = { collection, loop: false }
const looped = { collection, loop: true }

describe("rows / count", () => {
  test("renders each item once without loop", () => {
    expect(getRowCount(flat)).toBe(4)
  })

  test("repeats the items when looping", () => {
    expect(getRowCount(looped)).toBe(28)
  })
})

describe("rows / getRowOf", () => {
  test("returns the item index without loop", () => {
    expect(getRowOf(flat, "c")).toBe(2)
  })

  test("starts in the middle copy when looping", () => {
    expect(getRowOf(looped, "c")).toBe(14)
  })

  test("picks the copy nearest the given row", () => {
    expect(getRowOf(looped, "a", 3)).toBe(4)
  })

  test("returns -1 for an unknown value", () => {
    expect(getRowOf(flat, "z")).toBe(-1)
  })
})

describe("rows / stepRow", () => {
  test("skips disabled items", () => {
    expect(stepRow(flat, 0, 1)).toBe(2)
  })

  test("stops at the last row without loop", () => {
    expect(stepRow(flat, 3, 1)).toBe(3)
  })

  test("crosses into the next copy when looping", () => {
    expect(stepRow(looped, 15, 1)).toBe(16)
  })

  test("counts only enabled rows for a page step", () => {
    expect(stepRow(flat, 0, 2)).toBe(3)
  })
})

describe("rows / boundaries", () => {
  test("finds the first enabled row of the copy", () => {
    expect(getBoundaryRow(looped, 15, "first")).toBe(12)
  })

  test("finds the last enabled row of the copy", () => {
    expect(getBoundaryRow(looped, 12, "last")).toBe(15)
  })

  test("moves off a disabled row", () => {
    expect(getNearestEnabledRow(flat, 1)).toBe(2)
  })
})

describe("rows / shouldRecenter", () => {
  test("stays near the middle copy", () => {
    expect(shouldRecenter(looped, 10)).toBe(false)
  })

  test("recenters two copies away", () => {
    expect(shouldRecenter(looped, 2)).toBe(true)
  })

  test("never recenters without loop", () => {
    expect(shouldRecenter(flat, 2)).toBe(false)
  })
})
