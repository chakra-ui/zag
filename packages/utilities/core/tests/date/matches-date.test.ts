import { PersianCalendar, parseDate, parseDateTime, parseZonedDateTime, toCalendar } from "@internationalized/date"
import { describe, expect, test } from "vitest"
import { isDateUnavailable, matchesDate } from "../../src/date"

const christmas = parseDate("2026-12-25")
const saturday = parseDate("2026-12-05")
const monday = parseDate("2026-12-07")

describe("Date utilities / matchesDate", () => {
  test("no rules / matches nothing", () => {
    expect(matchesDate(christmas, undefined, "en-US")).toBe(false)
    expect(matchesDate(christmas, [], "en-US")).toBe(false)
  })

  test("date / matches the same day", () => {
    expect(matchesDate(christmas, parseDate("2026-12-25"), "en-US")).toBe(true)
    expect(matchesDate(monday, parseDate("2026-12-25"), "en-US")).toBe(false)
  })

  test("date / matches a date-time on that day", () => {
    expect(matchesDate(parseDateTime("2026-12-25T14:30"), christmas, "en-US")).toBe(true)
  })

  test("span / includes both ends", () => {
    const span = { start: parseDate("2026-12-20"), end: parseDate("2026-12-23") }
    expect(matchesDate(parseDate("2026-12-20"), span, "en-US")).toBe(true)
    expect(matchesDate(parseDate("2026-12-23"), span, "en-US")).toBe(true)
    expect(matchesDate(parseDate("2026-12-24"), span, "en-US")).toBe(false)
  })

  test("span / includes a date-time on the last day", () => {
    const span = { start: parseDate("2026-12-20"), end: parseDate("2026-12-23") }
    expect(matchesDate(parseDateTime("2026-12-23T18:00"), span, "en-US")).toBe(true)
  })

  test("span / a reversed span matches nothing", () => {
    const span = { start: parseDate("2026-12-23"), end: parseDate("2026-12-20") }
    expect(matchesDate(parseDate("2026-12-21"), span, "en-US")).toBe(false)
  })

  test("span / a one-day span matches that day", () => {
    const span = { start: christmas, end: christmas }
    expect(matchesDate(christmas, span, "en-US")).toBe(true)
  })

  test("weekday / an empty list matches nothing", () => {
    expect(matchesDate(saturday, { weekday: [] }, "en-US")).toBe(false)
  })

  test("weekday / zero is Sunday in every locale", () => {
    expect(matchesDate(saturday, { weekday: [0, 6] }, "en-US")).toBe(true)
    expect(matchesDate(saturday, { weekday: [0, 6] }, "de-DE")).toBe(true)
    expect(matchesDate(monday, { weekday: [0, 6] }, "de-DE")).toBe(false)
  })

  test("zoned date-time / matches on its local day", () => {
    const late = parseZonedDateTime("2026-12-25T23:30[America/New_York]")
    expect(matchesDate(late, christmas, "en-US")).toBe(true)
  })

  test("other calendars / match the same day in the Gregorian calendar", () => {
    const persian = toCalendar(christmas, new PersianCalendar())
    expect(matchesDate(persian, christmas, "fa-IR")).toBe(true)
    expect(matchesDate(persian, { start: parseDate("2026-12-24"), end: parseDate("2026-12-26") }, "fa-IR")).toBe(true)
    expect(matchesDate(toCalendar(saturday, new PersianCalendar()), { weekday: [6] }, "fa-IR")).toBe(true)
  })

  test("function / receives the date and locale", () => {
    expect(matchesDate(monday, (_date, locale) => locale === "fr-FR", "fr-FR")).toBe(true)
  })

  test("list / matches when any rule matches", () => {
    const rules = [christmas, { weekday: [0, 6] }]
    expect(matchesDate(saturday, rules, "en-US")).toBe(true)
    expect(matchesDate(christmas, rules, "en-US")).toBe(true)
    expect(matchesDate(monday, rules, "en-US")).toBe(false)
  })
})

describe("Date utilities / isDateUnavailable", () => {
  test("rules / unavailable", () => {
    expect(isDateUnavailable(saturday, { weekday: [6] }, "en-US")).toBe(true)
  })

  test("outside min and max / unavailable", () => {
    expect(isDateUnavailable(monday, undefined, "en-US", parseDate("2026-12-10"))).toBe(true)
    expect(isDateUnavailable(monday, undefined, "en-US", null, parseDate("2026-12-01"))).toBe(true)
  })

  test("inside min and max without rules / available", () => {
    expect(isDateUnavailable(monday, undefined, "en-US", parseDate("2026-12-01"), parseDate("2026-12-31"))).toBe(false)
  })
})
