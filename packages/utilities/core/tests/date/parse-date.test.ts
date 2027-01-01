import { describe, expect, test } from "vitest"
import { ensureValidCharacters, getDateInputSeparators, parseDateParts, parseDateString } from "../../src/date"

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

  test("preserves both formatter separators during input cleanup", () => {
    const swissItalian = getDateInputSeparators("it-CH", "UTC")
    const telugu = getDateInputSeparators("te", "UTC")

    expect(ensureValidCharacters("25.12.2023", swissItalian, "it-CH")).toBe("25.12.2023")
    expect(ensureValidCharacters("25-12-2023", telugu, "te")).toBe("25-12-2023")
    expect(ensureValidCharacters("25/12/2023", swissItalian, "it-CH")).toBe("25/12/2023")
    expect(ensureValidCharacters("25/12/2023", telugu, "te")).toBe("25/12/2023")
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
    expect(parseDateString("25122023", "te", "UTC")).toBeUndefined()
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
