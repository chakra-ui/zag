import { describe, expect, test } from "vitest"
import { isEqual } from "../src/equal"

describe("isEqual", () => {
  test("should return true for equal primitive values", () => {
    expect(isEqual(1, 1)).toBe(true)
    expect(isEqual("a", "a")).toBe(true)
    expect(isEqual(true, true)).toBe(true)
  })

  test("should return false for unequal primitive values", () => {
    expect(isEqual(1, 2)).toBe(false)
    expect(isEqual("a", "b")).toBe(false)
    expect(isEqual(true, false)).toBe(false)
  })

  test("should return true for equal object values", () => {
    const obj1 = { a: 1, b: 2 }
    const obj2 = { a: 1, b: 2 }
    expect(isEqual(obj1, obj2)).toBe(true)
  })

  test("should return false for unequal object values", () => {
    const obj1 = { a: 1, b: 2 }
    const obj2 = { a: 2, b: 2 }
    expect(isEqual(obj1, obj2)).toBe(false)
  })

  test("should check deep object values", () => {
    const obj1 = { positioning: { placement: "start" } }
    const obj2 = { positioning: { placement: "start" } }
    expect(isEqual(obj1, obj2)).toBe(true)
  })

  test("should compare with proxy", () => {
    const obj1 = { a: 1, b: 2, c: [1] }
    const obj2 = new Proxy({ a: 1, b: 2, c: [1] }, {})
    expect(isEqual(obj1, obj2)).toBe(true)
  })

  test("should respect positional equality", () => {
    const arr1 = [{ id: 1 }, { id: 2 }, { id: 3 }]
    const arr2 = [{ id: 2 }, { id: 1 }, { id: 3 }]
    expect(isEqual(arr1, arr2)).toBe(false)
  })

  test("should return false when either object has extra keys", () => {
    const narrow = { style: "percent" }
    const wide = { style: "percent", maximumFractionDigits: 2 }
    expect(isEqual(wide, narrow)).toBe(false)
    expect(isEqual(narrow, wide)).toBe(false)
  })

  test("should compare dates by time", () => {
    expect(isEqual(new Date(2024, 0, 1), new Date(2024, 0, 1))).toBe(true)
    expect(isEqual(new Date(2024, 0, 1), new Date(2024, 0, 2))).toBe(false)
    expect(isEqual(new Date(NaN), new Date(NaN))).toBe(true)
    expect(isEqual([{ due: new Date(2024, 0, 1) }], [{ due: new Date(2024, 0, 2) }])).toBe(false)
  })

  test("should compare regular expressions by source and flags", () => {
    expect(isEqual(/a/i, /a/i)).toBe(true)
    expect(isEqual(/a/i, /a/)).toBe(false)
    expect(isEqual(/a/, /b/)).toBe(false)
  })

  test("should compare maps by entries", () => {
    expect(isEqual(new Map([["a", { b: 1 }]]), new Map([["a", { b: 1 }]]))).toBe(true)
    expect(isEqual(new Map([["a", 1]]), new Map([["a", 2]]))).toBe(false)
    expect(isEqual(new Map([["a", undefined]]), new Map([["b", undefined]]))).toBe(false)
    expect(isEqual(new Map([["a", 1]]), new Map())).toBe(false)
  })

  test("should compare sets by values", () => {
    expect(isEqual(new Set(["a", "b"]), new Set(["b", "a"]))).toBe(true)
    expect(isEqual(new Set(["a"]), new Set(["b"]))).toBe(false)
    expect(isEqual(new Set(["a"]), new Set())).toBe(false)
  })

  test("should compare files by reference", () => {
    const file = new File(["a"], "a.txt")
    expect(isEqual({ file }, { file })).toBe(true)
    expect(isEqual({ file }, { file: new File(["b"], "b.txt") })).toBe(false)
  })

  test("should return false for objects of different types", () => {
    expect(isEqual(new Date(), {})).toBe(false)
    expect(isEqual(new Map(), new Set())).toBe(false)
    expect(isEqual([], {})).toBe(false)
  })
})
