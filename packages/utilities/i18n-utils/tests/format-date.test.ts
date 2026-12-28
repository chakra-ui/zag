import { describe, expect, test } from "vitest"
import { formatDate } from "../src/format-date"

const date = new Date(2022, 0, 1, 4, 15, 30)
const run = (format: string, timeZone?: string) => formatDate(date, format, "en-US", timeZone)

describe("formatDate", () => {
  test("should format date correctly", () => {
    expect(run("yyyy-MM-DD")).toMatchInlineSnapshot(`"2022-01-01"`)
  })

  test("should handle different locales", () => {
    expect(run("EEEE, MMMM D, yyyy")).toMatchInlineSnapshot(`"Saturday, January 1, 2022"`)
  })

  test("should replace all format keys in the format string", () => {
    const date = new Date(2022, 0, 1, 13, 15, 30)
    const result = formatDate(date, "yyyy-MM-DD HH:mm:ss", "en-US")
    expect(result).toMatchInlineSnapshot(`"2022-01-01 13:15:30"`)
  })

  test("format day", () => {
    expect(run("d")).toMatchInlineSnapshot(`"1"`)
    expect(run("do")).toMatchInlineSnapshot(`"1st"`)
    expect(run("dd")).toMatchInlineSnapshot(`"01"`)
    expect(run("ddd")).toMatchInlineSnapshot(`"ddd"`)
    expect(run("dddd")).toMatchInlineSnapshot(`"dddd"`)

    expect(run("D")).toMatchInlineSnapshot(`"1"`)
    expect(run("Do")).toMatchInlineSnapshot(`"1st"`)
    expect(run("DD")).toMatchInlineSnapshot(`"01"`)
    expect(run("DDD")).toMatchInlineSnapshot(`"001"`)
    expect(run("DDDD")).toMatchInlineSnapshot(`"DDDD"`)
  })

  test("format month", () => {
    expect(run("M")).toMatchInlineSnapshot(`"1"`)
    expect(run("Mo")).toMatchInlineSnapshot(`"1st"`)
    expect(run("MM")).toMatchInlineSnapshot(`"01"`)
    expect(run("MMM")).toMatchInlineSnapshot(`"Jan"`)
    expect(run("MMMM")).toMatchInlineSnapshot(`"January"`)
    expect(run("MMMMM")).toMatchInlineSnapshot(`"J"`)
  })

  test("format year", () => {
    expect(run("y")).toMatchInlineSnapshot(`"2022"`)
    expect(run("yo")).toMatchInlineSnapshot(`"2022nd"`)
    expect(run("yy")).toMatchInlineSnapshot(`"22"`)
    expect(run("yyyy")).toMatchInlineSnapshot(`"2022"`)
    expect(run("Y")).toMatchInlineSnapshot(`"2022"`)
    expect(run("Yo")).toMatchInlineSnapshot(`"2022nd"`)
    expect(run("YY")).toMatchInlineSnapshot(`"22"`)
    expect(run("YYY")).toMatchInlineSnapshot(`"2022"`)
    expect(run("YYYY")).toMatchInlineSnapshot(`"2022"`)
  })

  test("format hour", () => {
    expect(run("h")).toMatchInlineSnapshot(`"4"`)
    expect(run("ho")).toMatchInlineSnapshot(`"4th"`)
    expect(run("hh")).toMatchInlineSnapshot(`"04"`)
    expect(run("H")).toMatchInlineSnapshot(`"4"`)
    expect(run("Ho")).toMatchInlineSnapshot(`"4th"`)
    expect(run("HH")).toMatchInlineSnapshot(`"04"`)
  })

  test("format minute", () => {
    expect(run("m")).toMatchInlineSnapshot(`"15"`)
    expect(run("mo")).toMatchInlineSnapshot(`"15th"`)
    expect(run("mm")).toMatchInlineSnapshot(`"15"`)
  })

  test("pads single-digit minutes and seconds", () => {
    const date = new Date(2022, 0, 1, 4, 5, 7)
    expect(formatDate(date, "mm", "en-US")).toBe("05")
    expect(formatDate(date, "ss", "en-US")).toBe("07")
    expect(formatDate(date, "HH:mm:ss", "en-US")).toBe("04:05:07")
  })

  test("format quarter", () => {
    expect(run("Q")).toMatchInlineSnapshot(`"1"`)
    expect(run("Qo")).toMatchInlineSnapshot(`"1st"`)
    expect(run("QQ")).toMatchInlineSnapshot(`"01"`)
    expect(run("QQQQ")).toMatchInlineSnapshot(`"1st quarter"`)
    expect(run("QQQQQ")).toMatchInlineSnapshot(`"1"`)
  })

  test("format week", () => {
    expect(run("w")).toMatchInlineSnapshot(`"1"`)
    expect(run("wo")).toMatchInlineSnapshot(`"1st"`)
    expect(run("ww")).toMatchInlineSnapshot(`"01"`)
  })

  test("format weekday", () => {
    expect(run("E")).toMatchInlineSnapshot(`"Sat"`)
    expect(run("EE")).toMatchInlineSnapshot(`"Sat"`)
    expect(run("EEE")).toMatchInlineSnapshot(`"Sat"`)
    expect(run("EEEE")).toMatchInlineSnapshot(`"Saturday"`)
    expect(run("EEEEE")).toMatchInlineSnapshot(`"S"`)
    expect(run("EEEEEE")).toMatchInlineSnapshot(`"Sa"`)
  })

  test("pads single-digit minutes and seconds", () => {
    const date = new Date(2022, 0, 1, 16, 5, 7)
    expect(formatDate(date, "hh:mm:ss a", "en-US")).toBe("04:05:07 PM")
  })

  test("format era", () => {
    expect(run("G")).toBe("AD")
    expect(run("GGGG")).toBe("Anno Domini")
  })

  test("format day period", () => {
    expect(run("a")).toBe("AM")
    expect(run("aaaa")).toBe("am")
  })

  test("format timezone in a 24-hour locale", () => {
    expect(formatDate(date, "z", "de-DE", "UTC")).toBe("GMT+0")
  })

  test("leaves text that isn't a token", () => {
    expect(run("Today is EEEE")).toBe("Today is Saturday")
  })

  test("formats in locales with a 24-hour clock", () => {
    expect(formatDate(date, "DD/MM/yyyy", "fr-FR")).toBe("01/01/2022")
    expect(formatDate(date, "HH:mm", "fr-FR")).toBe("04:15")
    expect(formatDate(date, "EEEE D MMMM yyyy", "de-DE")).toBe("Samstag 1 Januar 2022")
    expect(formatDate(date, "yyyy/MM/DD", "ja-JP")).toBe("2022/01/01")
  })

  test("doesn't format the letters of an inserted name", () => {
    const december = new Date(2022, 11, 1)
    expect(formatDate(december, "MMMMM", "en-US")).toBe("D")
    expect(formatDate(december, "EEEEE", "en-US")).toBe("T")
  })

  test("formats keys separated by one character", () => {
    expect(run("D D D")).toBe("1 1 1")
  })

  test("formats the time zone in any locale", () => {
    expect(formatDate(date, "zzz", "en-US", "Asia/Tokyo")).toBe("GMT+9")
    expect(formatDate(date, "zzzz", "en-US", "Asia/Tokyo")).toBe("GMT+09:00")
    expect(formatDate(date, "zzz", "fr-FR", "Asia/Tokyo")).toBe("UTC+9")
  })

  test("uses the time zone for every part of the date", () => {
    const date = new Date(Date.UTC(2022, 11, 31, 20, 5, 7))
    const inTokyo = (format: string) => formatDate(date, format, "en-US", "Asia/Tokyo")
    expect(inTokyo("yyyy-MM-DD HH:mm:ss zzz")).toBe("2023-01-01 05:05:07 GMT+9")
    expect(inTokyo("EEEE, MMMM D, h:mm a")).toBe("Sunday, January 1, 5:05 AM")
    expect(inTokyo("QQQ")).toBe("Q1")
    expect(formatDate(date, "EEEE, MMMM D, h:mm a", "en-US", "America/New_York")).toBe("Saturday, December 31, 3:05 PM")
  })

  test("shows midnight as 00 in a time zone", () => {
    const date = new Date(Date.UTC(2022, 0, 1, 15, 0))
    expect(formatDate(date, "DD HH:mm", "en-US", "Asia/Tokyo")).toBe("02 00:00")
    expect(formatDate(date, "DD hh:mm a", "en-US", "Asia/Tokyo")).toBe("02 12:00 AM")
  })

  test("uses a zone's half-hour offset and daylight saving time", () => {
    const date = new Date(Date.UTC(2022, 6, 1, 12, 0))
    expect(formatDate(date, "HH:mm", "en-US", "Asia/Kolkata")).toBe("17:30")
    expect(formatDate(date, "HH:mm", "en-US", "Europe/London")).toBe("13:00")
  })

  test("uses the calendar of the locale for every part of the date", () => {
    const date = new Date(Date.UTC(2026, 11, 28, 16, 9, 8))
    expect(formatDate(date, "yyyy-MM-dd MMMM", "en-US-u-ca-hebrew", "UTC")).toBe("5787-04-18 Tevet")
    expect(formatDate(date, "y/M/d", "en-US-u-ca-hebrew", "UTC")).toBe("5787/4/18")
    expect(formatDate(date, "yyyy-MM-dd", "th-TH", "UTC")).toBe("2569-12-28")
  })

  test("gives a numeric month in locales that only have month names", () => {
    const date = new Date(Date.UTC(2026, 11, 28))
    expect(formatDate(date, "yyyy-MM-dd", "he-IL-u-ca-hebrew", "UTC")).toBe("5787-04-18")
  })

  test("uses the related year in calendars that name their years", () => {
    const date = new Date(Date.UTC(2026, 11, 28))
    expect(formatDate(date, "yyyy-MM-dd", "en-US-u-ca-chinese", "UTC")).toBe("2026-11-20")
    expect(formatDate(date, "yy-M-d", "zh-CN-u-ca-chinese", "UTC")).toBe("26-11-20")
  })

  test("marks the leap month in a calendar that repeats a month", () => {
    const date = new Date(Date.UTC(2025, 7, 1))
    expect(formatDate(date, "yyyy-MM-dd", "en-US-u-ca-chinese", "UTC")).toBe("2025-06bis-08")
  })

  test("uses the digits of the locale", () => {
    const date = new Date(Date.UTC(2026, 11, 28, 16, 9, 8))
    expect(formatDate(date, "HH:mm:ss", "ar-EG", "UTC")).toBe("١٦:٠٩:٠٨")
    expect(formatDate(date, "yyyy-MM-dd", "ar-EG", "UTC")).toBe("٢٠٢٦-١٢-٢٨")
    expect(formatDate(date, "HH:mm:ss", "en-US-u-nu-arab", "UTC")).toBe("١٦:٠٩:٠٨")
  })

  test("crosses midnight in the time zone", () => {
    const date = new Date(Date.UTC(2026, 11, 31, 20, 9, 8))
    expect(formatDate(date, "yyyy-MM-dd HH:mm:ss", "en-US", "Asia/Tokyo")).toBe("2027-01-01 05:09:08")
  })

  test("crosses midnight in the time zone in another calendar", () => {
    const date = new Date(Date.UTC(2026, 11, 31, 20, 9, 8))
    expect(formatDate(date, "yyyy-MM-dd MMMM", "en-US-u-ca-hebrew", "Asia/Tokyo")).toBe("5787-04-22 Tevet")
  })
})
