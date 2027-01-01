import { BuddhistCalendar, PersianCalendar } from "@internationalized/date"
import { afterEach, describe, expect, test, vi } from "vitest"
import { parseDateParts, parseDateString } from "../../src/date"

describe("parse date", () => {
  test("reads both Swiss Italian date formats", () => {
    expect(parseDateString("05.03.2024", "it-CH", "UTC")?.toString()).toBe("2024-03-05")
    expect(parseDateString("05/03/2024", "it-CH", "UTC")?.toString()).toBe("2024-03-05")
  })

  test("reads both Telugu date formats", () => {
    expect(parseDateString("05-03-2024", "te", "UTC")?.toString()).toBe("2024-03-05")
    expect(parseDateString("5/3/2024", "te", "UTC")?.toString()).toBe("2024-03-05")
  })

  test("reads Bulgarian and Macedonian dates with or without the year suffix", () => {
    expect(parseDateString("05.03.2024 г.", "bg", "UTC")?.toString()).toBe("2024-03-05")
    expect(parseDateString("05.03.2024", "bg", "UTC")?.toString()).toBe("2024-03-05")
    expect(parseDateString("05.03.2024\u202fг.", "mk", "UTC")?.toString()).toBe("2024-03-05")
    expect(parseDateString("05.03.2024", "mk", "UTC")?.toString()).toBe("2024-03-05")
  })

  test("preserves the numeric field order when formats use the same separator", () => {
    const formatter = new Intl.DateTimeFormat("mt", {
      day: "numeric",
      month: "numeric",
      year: "numeric",
      timeZone: "UTC",
    })
    const text = formatter.format(new Date(Date.UTC(2024, 0, 15, 12)))

    expect(parseDateString(text, "mt", "UTC")?.toString()).toBe("2024-01-15")
  })

  test("rejects malformed numeric dates", () => {
    expect(parseDateString("05!03!2024", "it-CH", "UTC")).toBeUndefined()
    expect(parseDateString("2512202", "te", "UTC")).toBeUndefined()
  })

  test("reads ISO dates and dates with a month name", () => {
    expect(parseDateString("2024-03-05T12:00:00", "en-US", "UTC")?.toString()).toBe("2024-03-05")
    expect(parseDateString("5 March 2024", "en-US", "UTC")?.toString()).toBe("2024-03-05")
  })

  test("preserves the position of missing fields in a partial date", () => {
    const today = new Date()
    expect(parseDateString("03//2024", "en-US", "UTC")).toMatchObject({
      year: 2024,
      month: 3,
      day: today.getDate(),
    })
    expect(parseDateString("/28/2024", "en-US", "UTC")).toMatchObject({
      year: 2024,
      month: today.getMonth() + 1,
      day: 28,
    })
    expect(parseDateString("//", "en-US", "UTC")).toBeUndefined()
  })

  test("keeps the fallback for shortened ISO dates", () => {
    expect(parseDateString("2024", "en-US", "UTC")?.toString()).toBe(
      parseDateString("2024-01-01", "en-US", "UTC")!.toString(),
    )
    expect(parseDateString("2024-03", "en-US", "UTC")?.toString()).toBe(
      parseDateString("2024-03-01", "en-US", "UTC")!.toString(),
    )
  })

  test("with month", () => {
    const today = new Date()
    const date = parseDateString("03", "en-US", "UTC")
    expect(date).contain({
      month: 3,
      day: today.getDate(),
      year: today.getFullYear(),
    })
  })

  test("with just month/day", () => {
    const today = new Date()
    const date = parseDateString("03/28", "en-US", "UTC")
    expect(date).contain({
      month: 3,
      day: 28,
      year: today.getFullYear(),
    })
  })

  test("with just month/day/year", () => {
    const date = parseDateString("03/28/2023", "en-US", "UTC")
    expect(date).contain({
      month: 3,
      day: 28,
      year: 2023,
    })
  })

  test("with just month/day/year [shortform]", () => {
    const date = parseDateString("03/28/23", "en-US", "UTC")
    expect(date).contain({
      month: 3,
      day: 28,
      year: 2023,
    })
  })

  test("with just month/day/year [shortform - different locale]", () => {
    const date = parseDateString("10.1.23", "de-DE", "UTC")
    expect(date).contain({
      month: 1,
      day: 10,
      year: 2023,
    })
  })

  test("with just month/day/year [malformed year - different locale]", () => {
    const date = parseDateString("10.1.293", "de-DE", "UTC")
    expect(date).contain({
      month: 1,
      day: 10,
      year: 2930,
    })
  })

  test("cs-CZ full format with dot-space separators", () => {
    const date = parseDateString("20. 10. 2000", "cs-CZ", "UTC")
    expect(date).contain({
      day: 20,
      month: 10,
      year: 2000,
    })
  })

  test("cs-CZ short form without spaces", () => {
    const date = parseDateString("20.10.2000", "cs-CZ", "UTC")
    expect(date).contain({
      day: 20,
      month: 10,
      year: 2000,
    })
  })

  test("sk-SK full format with dot-space separators", () => {
    const date = parseDateString("20. 10. 2000", "sk-SK", "UTC")
    expect(date).contain({
      day: 20,
      month: 10,
      year: 2000,
    })
  })
})

const read = (text: string, locale: string, timeZone = "UTC") => parseDateString(text, locale, timeZone)?.toString()

describe("parse date / ISO", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  test("keeps the written day on a host behind UTC", () => {
    vi.stubEnv("TZ", "America/New_York")
    expect(read("2024-01-15", "en-US")).toBe("2024-01-15")
    expect(read("2024-01-15", "es-CL")).toBe("2024-01-15")
    expect(read("2024-01", "en-US")).toBe("2024-01-01")
    expect(read("2024", "en-US")).toBe("2024-01-01")
  })

  test("keeps the written day on a host ahead of UTC", () => {
    vi.stubEnv("TZ", "Asia/Tokyo")
    expect(read("2024-01-15", "en-US")).toBe("2024-01-15")
    expect(read("2024-01-15", "es-CL")).toBe("2024-01-15")
  })

  test("keeps the written day when the time has no offset", () => {
    expect(read("2024-01-15T23:30:00", "en-US", "Asia/Tokyo")).toBe("2024-01-15")
  })

  test("uses the picker's time zone when the time has an offset", () => {
    expect(read("2024-01-15T23:30:00Z", "en-US", "Asia/Tokyo")).toBe("2024-01-16")
    expect(read("2024-01-15T00:30:00Z", "en-US", "America/New_York")).toBe("2024-01-14")
  })
})

describe("parse date / days that don't exist", () => {
  test("aren't dates", () => {
    expect(read("2024-02-30", "en-US")).toBeUndefined()
    expect(read("02/30/2024", "en-US")).toBeUndefined()
    expect(read("2024-13-01", "en-US")).toBeUndefined()
    expect(read("00/10/2024", "en-US")).toBeUndefined()
    expect(read("Feb 30, 2024", "en-US")).toBeUndefined()
  })

  test("accepts the 29th of February in a leap year only", () => {
    expect(read("2024-02-29", "en-US")).toBe("2024-02-29")
    expect(read("2023-02-29", "en-US")).toBeUndefined()
  })
})

describe("parse date / other separators", () => {
  test("follow the locale's order", () => {
    expect(read("01-15-2024", "en-US")).toBe("2024-01-15")
    expect(read("1 15 2024", "en-US")).toBe("2024-01-15")
    expect(read("15/01/2024", "de-DE")).toBe("2024-01-15")
    expect(read("15/01/2024", "es-CL")).toBe("2024-01-15")
    expect(read("2024.01.15", "ja-JP")).toBe("2024-01-15")
    expect(read("15-01-2024", "ar-EG")).toBe("2024-01-15")
  })

  test("never swap the month and day", () => {
    expect(read("15-01-2024", "en-US")).toBeUndefined()
    expect(read("03-04-2024", "en-US")).toBe("2024-03-04")
    expect(read("03-04-2024", "de-DE")).toBe("2024-04-03")
  })

  test("read a year at the start in any locale", () => {
    expect(read("2024/01/15", "en-US")).toBe("2024-01-15")
    expect(read("2024年1月15日", "ja-JP")).toBe("2024-01-15")
  })

  test("aren't needed between eight digits", () => {
    expect(read("01152024", "en-US")).toBe("2024-01-15")
    expect(read("15012024", "de-DE")).toBe("2024-01-15")
    expect(read("20240115", "ja-JP")).toBe("2024-01-15")
  })
})

describe("parse date / month names", () => {
  test("in English", () => {
    expect(read("Jan 15, 2024", "en-US")).toBe("2024-01-15")
    expect(read("15 January 2024", "en-US")).toBe("2024-01-15")
    expect(read("Monday, January 15, 2024", "en-US")).toBe("2024-01-15")
    expect(read("15-Jan-24", "en-US")).toBe("2024-01-15")
  })

  test("in the locale's language", () => {
    expect(read("15. Januar 2024", "de-DE")).toBe("2024-01-15")
    expect(read("15 janv. 2024", "fr-FR")).toBe("2024-01-15")
    expect(read("15 de enero de 2024", "es-CL")).toBe("2024-01-15")
    expect(read("15 tháng 12, 2024", "vi-VN")).toBe("2024-12-15")
    expect(read("١٥ يناير ٢٠٢٤", "ar-EG")).toBe("2024-01-15")
  })

  test("in English for another locale", () => {
    expect(read("15 Jan 2024", "ja-JP")).toBe("2024-01-15")
    expect(read("May 1, 2024", "de-DE")).toBe("2024-05-01")
  })

  test("use this year when it's missing", () => {
    expect(read("Jan 15", "en-US")).toBe(`${new Date().getFullYear()}-01-15`)
  })

  test("need a day or a year, and nothing else", () => {
    expect(read("January", "en-US")).toBeUndefined()
    expect(read("Jan 15 2024 dinner", "en-US")).toBeUndefined()
    expect(read("hello", "en-US")).toBeUndefined()
  })
})

describe("parse date / other calendars", () => {
  test("reads the locale's own digits", () => {
    expect(read("١٥/٠١/٢٠٢٤", "ar-EG")).toBe("2024-01-15")
    expect(read("١٥\u200f/٠١\u200f/٢٠٢٤", "ar-EG")).toBe("2024-01-15")
  })

  test("reads Buddhist years in Thai", () => {
    expect(read("15/01/2567", "th-TH")).toBe("2024-01-15")
    expect(read("15 มกราคม 2567", "th-TH")).toBe("2024-01-15")
    expect(read("2024-01-15", "th-TH")).toBe("2024-01-15")
  })

  test("returns the date in the calendar passed", () => {
    const thai = parseDateString("15/01/2567", "th-TH", "UTC", new BuddhistCalendar())
    expect(thai).toMatchObject({ year: 2567, month: 1, day: 15 })
    expect(thai?.toString()).toBe("2024-01-15")

    const persian = parseDateString("۱۴۰۲/۱۰/۲۵", "fa-IR", "UTC", new PersianCalendar())
    expect(persian).toMatchObject({ year: 1402, month: 10, day: 25 })
    expect(persian?.toString()).toBe("2024-01-15")
  })

  test("doesn't read Persian dates as Gregorian ones", () => {
    expect(read("۱۴۰۲/۱۰/۲۵", "fa-IR")).toBeUndefined()
  })

  test("reads years with an era", () => {
    expect(read("令和6年1月15日", "ja-JP")).toBe("2024-01-15")
    expect(read("R6/01/15", "ja-JP")).toBe("2024-01-15")
    expect(read("平成12年1月15日", "ja-JP")).toBe("2000-01-15")
    expect(read("民國113/01/15", "zh-TW")).toBe("2024-01-15")
    expect(read("15/1/2567 พ.ศ.", "th-TH")).toBe("2024-01-15")
    expect(read("1/15/2567 BE", "en-US")).toBe("2024-01-15")
    expect(read("15 Jan 2567 BE", "en-US")).toBe("2024-01-15")
  })

  test("doesn't take a stray letter for a Japanese era", () => {
    expect(read("S5/3/24", "en-US")).toBeUndefined()
  })

  test("reads what a locale with era years shows", () => {
    expect(read("R6/01/15", "ja-JP-u-ca-japanese")).toBe("2024-01-15")
    expect(read("民國113/01/15", "zh-TW-u-ca-roc")).toBe("2024-01-15")
  })
})

describe("parse date / impossible dates", () => {
  test("rejects a day the month doesn't have", () => {
    expect(parseDateString("02/31/2023", "en-US", "UTC")).toBeUndefined()
    expect(parseDateString("02/29/2023", "en-US", "UTC")).toBeUndefined()
    expect(parseDateString("02/29/2024", "en-US", "UTC")).toMatchObject({ year: 2024, month: 2, day: 29 })
  })

  test("rejects zero months and days", () => {
    expect(parseDateString("00/10/2023", "en-US", "UTC")).toBeUndefined()
    expect(parseDateString("10/00/2023", "en-US", "UTC")).toBeUndefined()
  })
})

describe("parse date / parts of a full date", () => {
  const parts = (text: string, locale: string) => parseDateParts({ text, locale, timeZone: "UTC" })

  test("reads the locale's order, separators and digits", () => {
    expect(parts("12/25/2024", "en-US")).toEqual({ year: 2024, month: 12, day: 25 })
    expect(parts("25/12/2024", "en-GB")).toEqual({ year: 2024, month: 12, day: 25 })
    expect(parts("2024. 12. 25.", "ko-KR")).toEqual({ year: 2024, month: 12, day: 25 })
    expect(parts("۱۴۰۴/۵/۱۲", "fa-IR")).toEqual({ year: 1404, month: 5, day: 12 })
  })

  test("ignores partial dates and other text", () => {
    expect(parts("12/25", "en-US")).toBeUndefined()
    expect(parts("12/25/24", "en-US")).toBeUndefined()
    expect(parts("Room 12", "en-US")).toBeUndefined()
  })
})

describe("parse date / time after the date", () => {
  test("ignores the time", () => {
    expect(parseDateString("12/25/2024 10:00", "en-US", "UTC")?.toString()).toBe("2024-12-25")
    expect(parseDateString("12/25/2024, 10:00:00 AM", "en-US", "UTC")?.toString()).toBe("2024-12-25")
    expect(parseDateString("25.12.2024, 10:00", "de-DE", "UTC")?.toString()).toBe("2024-12-25")
    expect(parseDateString("Dec 25, 2024 10:00", "en-US", "UTC")?.toString()).toBe("2024-12-25")
  })

  test("still reads the offset of an ISO date", () => {
    expect(parseDateString("2024-01-15 02:00Z", "en-US", "America/New_York")?.toString()).toBe("2024-01-14")
  })
})

describe("parse date / Gregorian years in Thai", () => {
  test("keeps a year that can't be a Buddhist one", () => {
    expect(parseDateString("15/01/2024", "th-TH", "UTC")?.toString()).toBe("2024-01-15")
    expect(parseDateString("Jan 15, 2024", "th-TH", "UTC")?.toString()).toBe("2024-01-15")
  })

  test("still reads Buddhist years", () => {
    expect(parseDateString("15/01/2567", "th-TH", "UTC")?.toString()).toBe("2024-01-15")
  })
})
