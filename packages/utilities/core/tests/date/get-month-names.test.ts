import { describe, expect, it, vi } from "vitest"
import { CalendarDate, HebrewCalendar, PersianCalendar, toCalendar, toZoned } from "@internationalized/date"
import { getMonthNames } from "../../src/date"

describe("getMonthNames", () => {
  it("en / returns the list of month names", () => {
    expect(getMonthNames("en")).toEqual([
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ])
  })

  it("en / returns the list of month names in short format", () => {
    expect(getMonthNames("en", "short")).toEqual([
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ])
  })

  it("en / returns the list of month names in numeric format", () => {
    expect(getMonthNames("ru")).toMatchInlineSnapshot(`
      [
        "январь",
        "февраль",
        "март",
        "апрель",
        "май",
        "июнь",
        "июль",
        "август",
        "сентябрь",
        "октябрь",
        "ноябрь",
        "декабрь",
      ]
    `)
  })

  it("fa-IR / returns Persian month names west of UTC on the first of the month", () => {
    vi.stubEnv("TZ", "America/Los_Angeles")
    try {
      // 2024-03-20 is 1 Farvardin 1403, the first of the month
      const persianDate = toCalendar(new CalendarDate(2024, 3, 20), new PersianCalendar())
      const months = getMonthNames("fa-IR", "long", persianDate)
      expect(months).toHaveLength(12)
      // Should not contain Gregorian month names
      expect(months[0]).not.toBe("January")
      // First Persian month is Farvardin
      expect(months[0]).toContain("فروردین")
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it("keeps Hebrew leap-month labels when the reference date carries a time zone", () => {
    const first = new CalendarDate(new HebrewCalendar(), 5784, 1, 1)
    const labels = getMonthNames("en", "long", first.set({ day: 15 }))
    expect(labels).toHaveLength(13)

    const eastOfUtc = toCalendar(toZoned(first, "Pacific/Kiritimati"), first.calendar)
    expect(getMonthNames("en", "long", eastOfUtc)).toEqual(labels)

    const westOfUtc = toCalendar(toZoned(first, "America/Los_Angeles"), first.calendar)
    expect(getMonthNames("en", "long", westOfUtc)).toEqual(labels)
  })

  it("en / returns 12 Gregorian months when referenceDate is Gregorian", () => {
    const gregorianDate = new CalendarDate(2024, 6, 15)
    const months = getMonthNames("en", "long", gregorianDate)
    expect(months).toHaveLength(12)
    expect(months[0]).toBe("January")
  })
})
