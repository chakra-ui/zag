import { describe, expect, test } from "vitest"
import { createFormatter, createParser, formatValue, isPartialNumber, parseValue } from "../src/number-input.utils"

const setup = (locale: string, formatOptions?: Intl.NumberFormatOptions) => {
  const props: Record<string, any> = { locale, formatOptions }
  const computed: Record<string, any> = {
    formatter: createFormatter(locale, formatOptions),
    parser: createParser(locale, formatOptions),
  }
  return { prop: (key: string) => props[key], computed: (key: string) => computed[key] } as any
}

describe("number-input / without formatOptions", () => {
  test("reads the locale's decimal separator", () => {
    expect(parseValue("10,5", setup("sv-SE"))).toBe(10.5)
    expect(parseValue("10,5", setup("de-DE"))).toBe(10.5)
    expect(parseValue("-10,5", setup("sv-SE"))).toBe(-10.5)
  })

  test("reads the locale's group separator", () => {
    expect(parseValue("1,234", setup("en-US"))).toBe(1234)
    expect(parseValue("1.234,5", setup("de-DE"))).toBe(1234.5)
  })

  test("reads a plain number the same in every locale", () => {
    expect(parseValue("10.5", setup("sv-SE"))).toBe(10.5)
    expect(parseValue("10.5", setup("de-DE"))).toBe(10.5)
    expect(parseValue("1.234", setup("de-DE"))).toBe(1.234)
    expect(parseValue("1.5e-7", setup("de-DE"))).toBe(1.5e-7)
  })

  test("isn't a number when empty or only a sign", () => {
    expect(parseValue("", setup("sv-SE"))).toBeNaN()
    expect(parseValue("-", setup("sv-SE"))).toBeNaN()
  })

  test("still reads the number before other text", () => {
    expect(parseValue("10px", setup("en-US"))).toBe(10)
  })

  test("keeps the point in the value", () => {
    expect(formatValue(10.5, setup("sv-SE"))).toBe("10.5")
  })

  test("accepts both decimal separators while typing", () => {
    expect(isPartialNumber("10,", setup("sv-SE"))).toBe(true)
    expect(isPartialNumber("10.", setup("sv-SE"))).toBe(true)
    expect(isPartialNumber("10.5.", setup("sv-SE"))).toBe(false)
    expect(isPartialNumber("10a", setup("sv-SE"))).toBe(false)
  })
})

describe("number-input / with formatOptions", () => {
  test("reads and accepts only the locale's format", () => {
    expect(parseValue("10,5", setup("sv-SE", {}))).toBe(10.5)
    expect(parseValue("1.234", setup("de-DE", {}))).toBe(1234)
    expect(isPartialNumber("10.5", setup("sv-SE", {}))).toBe(false)
  })
})
