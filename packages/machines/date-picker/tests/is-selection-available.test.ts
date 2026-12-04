import { parseDate } from "@internationalized/date"
import { describe, expect, test } from "vitest"
import { isSelectionAvailable } from "../src/date-picker.utils"

const weekends = { weekday: [0, 6] }
const friday = parseDate("2026-10-16")
const saturday = parseDate("2026-10-17")
const monday = parseDate("2026-10-19")
const wednesday = parseDate("2026-10-21")

function single(values: Array<ReturnType<typeof parseDate> | null>) {
  return isSelectionAvailable(values, {
    unavailable: weekends,
    locale: "en-US",
    range: false,
    allowUnavailableInRange: false,
  })
}

function range(values: Array<ReturnType<typeof parseDate> | null>, allowUnavailableInRange = false) {
  return isSelectionAvailable(values, { unavailable: weekends, locale: "en-US", range: true, allowUnavailableInRange })
}

describe("isSelectionAvailable / single and multiple", () => {
  test("no rules allow anything", () => {
    const options = { unavailable: undefined, locale: "en-US", range: true, allowUnavailableInRange: false }
    expect(isSelectionAvailable([saturday], options)).toBe(true)
  })

  test("an empty value is always available", () => {
    expect(single([])).toBe(true)
    expect(range([null, null])).toBe(true)
  })

  test("an unavailable date is refused", () => {
    expect(single([saturday])).toBe(false)
    expect(single([friday])).toBe(true)
  })

  test("one unavailable date refuses the whole set", () => {
    expect(single([friday, monday, saturday])).toBe(false)
    expect(single([friday, monday, wednesday])).toBe(true)
  })
})

describe("isSelectionAvailable / range", () => {
  test("a range within available days is allowed", () => {
    expect(range([monday, wednesday])).toBe(true)
  })

  test("a range spanning an unavailable day is refused", () => {
    expect(range([friday, monday])).toBe(false)
  })

  test("a reversed range spanning an unavailable day is refused", () => {
    expect(range([monday, friday])).toBe(false)
  })

  test("a range spanning an unavailable day is allowed with allowUnavailableInRange", () => {
    expect(range([friday, monday], true)).toBe(true)
  })

  test("an unavailable end is refused even with allowUnavailableInRange", () => {
    expect(range([friday, saturday], true)).toBe(false)
    expect(range([saturday, monday], true)).toBe(false)
  })

  test("a one-day range on an available day is allowed", () => {
    expect(range([friday, friday])).toBe(true)
  })

  test("a range with only its start is checked on the start", () => {
    expect(range([friday])).toBe(true)
    expect(range([saturday])).toBe(false)
    expect(range([friday, null])).toBe(true)
  })

  test("a span rule inside the range is refused", () => {
    const options = {
      unavailable: { start: parseDate("2026-10-20"), end: parseDate("2026-10-21") },
      locale: "en-US",
      range: true,
      allowUnavailableInRange: false,
    }
    expect(isSelectionAvailable([monday, parseDate("2026-10-22")], options)).toBe(false)
    expect(isSelectionAvailable([parseDate("2026-10-22"), parseDate("2026-10-23")], options)).toBe(true)
  })
})
