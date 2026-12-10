import { describe, expect, test } from "vitest"
import { formatDate } from "../../src/i18n"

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

  test.skip("format timezone", () => {
    expect(run("z")).toMatchInlineSnapshot(`"GMT"`)
    expect(run("zz")).toMatchInlineSnapshot(`"GMT"`)
    expect(run("zzz")).toMatchInlineSnapshot(`"GMT"`)
    expect(run("zzzz")).toMatchInlineSnapshot(`"GMT"`)
  })
})
