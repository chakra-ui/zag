import { expect, test } from "vitest"
import { createNumberParser } from "../../src/i18n"

const locales = [
  "en-US",
  "de-DE",
  "fr-FR",
  "de-CH",
  "ar-EG",
  "ar-AE",
  "fa-IR",
  "hi-IN-u-nu-deva",
  "ja-JP",
  "es-ES",
  "ru-RU",
  "he-IL",
  "bn-BD",
  "zh-CN",
]
const optionSets: Intl.NumberFormatOptions[] = [
  {},
  { useGrouping: false },
  { minimumFractionDigits: 2, maximumFractionDigits: 2 },
  { style: "percent" },
  { style: "percent", maximumFractionDigits: 2 },
  { style: "currency", currency: "USD" },
  { style: "currency", currency: "EUR", currencySign: "accounting" },
  { style: "currency", currency: "JPY" },
  { style: "unit", unit: "kilometer" },
  { style: "unit", unit: "day", unitDisplay: "long" },
  { signDisplay: "always" },
]
const values = [0, 1, -1, 12, -1234.5, 1234567.891, 0.5, -0.07, 0.123, 99.99, 1e6, 0.0001]

type ParserExample = [input: string, expected: number | boolean, min?: number, max?: number]

function checkExamples(locale: string, options: Intl.NumberFormatOptions, examples: ParserExample[]) {
  const parser = createNumberParser(locale, options)

  for (const [input, expected, min, max] of examples) {
    const description = `${locale} ${JSON.stringify(options)} ${JSON.stringify(input)}`
    if (typeof expected === "boolean") {
      expect(parser.isValidPartialNumber(input, min, max), description).toBe(expected)
    } else {
      expect(parser.parse(input), description).toBe(expected)
    }
  }
}

function checkRoundTrip(locale: string, options: Intl.NumberFormatOptions, inputs: string[]) {
  const parser = createNumberParser(locale, options)
  const formatter = new Intl.NumberFormat(locale, options)

  for (const input of inputs) {
    expect(formatter.format(parser.parse(input)), `${locale} ${JSON.stringify(input)}`).toBe(input)
  }
}

test("round-trips the text Intl displays", () => {
  const failures: string[] = []

  for (const locale of locales) {
    for (const options of optionSets) {
      const parser = createNumberParser(locale, options)
      const formatter = new Intl.NumberFormat(locale, options)

      for (const value of values) {
        const text = formatter.format(value)
        const parsed = parser.parse(text)

        if (formatter.format(parsed) !== text || !parser.isValidPartialNumber(text)) {
          failures.push(`${locale} ${JSON.stringify(options)}: ${JSON.stringify(text)} parsed as ${parsed}`)
        }
      }
    }
  }

  expect(failures).toEqual([])
})

test("reads localized digits, punctuation, and unit words", () => {
  const cases: Array<[string, Intl.NumberFormatOptions, string, number]> = [
    ["de-CH", {}, "1'234.5", 1234.5],
    ["de-CH", {}, "1’234.5", 1234.5],
    ["fr-FR", {}, "1 234,5", 1234.5],
    ["ar-EG", {}, "١٢٣,٥", 123.5],
    ["ar-EG", {}, "١٢٣،٥", 123.5],
    ["en-US", {}, "۱۲۳", 123],
    ["en-US", {}, "１２３．５", 123.5],
    ["en-US", {}, "一零二", 102],
    ["en-US-x-test", {}, "१२३", 123],
    ["en-US", { numberingSystem: "mathbold" }, "𝟏𝟐.𝟑", 12.3],
    ["en-US-u-nu-mathbold", {}, "𝟏𝟐.𝟑", 12.3],
    ["en-US", { numberingSystem: "deva" }, "१२३", 123],
    ["bn-BD-u-nu-beng", {}, "1234.5", 1234.5],
    ["en-US", {}, "1,234", 1234],
    ["fi-FI", {}, "−12", -12],
    ["ar-EG", { style: "unit", unit: "day", unitDisplay: "long" }, "يومان", 2],
  ]

  for (const [locale, options, input, expected] of cases) {
    const parser = createNumberParser(locale, options)
    expect(parser.isValidPartialNumber(input), input).toBe(true)
    expect(parser.parse(input), input).toBe(expected)
  }
})

test("allows edits in progress and applies sign bounds while typing", () => {
  const parser = createNumberParser("en-US", { signDisplay: "always" })

  for (const input of ["", "-", "+", ".", "-.", ","]) {
    expect(parser.isValidPartialNumber(input)).toBe(true)
    expect(parser.parse(input)).toBeNaN()
  }

  expect(parser.isValidPartialNumber("-1", 0)).toBe(false)
  expect(parser.isValidPartialNumber("+1", -10, 0)).toBe(false)
  expect(parser.isValidPartialNumber("1.")).toBe(true)
  expect(parser.parse("1.")).toBe(1)
  expect(createNumberParser("en-US").isValidPartialNumber("+1")).toBe(false)
  expect(createNumberParser("en-US").parse("+1")).toBe(1)
})

test("rejects malformed or non-finite input", () => {
  const parser = createNumberParser("en-US")

  for (const input of [
    "0x10",
    "0b10",
    "Infinity",
    "∞",
    "--1",
    "1+2",
    "1.2.3",
    "1.2,3",
    "1e309",
    "1e1,2",
    "3٤",
    "1~3~",
  ]) {
    expect(parser.isValidPartialNumber(input), input).toBe(false)
    expect(parser.parse(input), input).toBeNaN()
  }
})

test("distinguishes space grouping from padding beside a currency symbol", () => {
  const parser = createNumberParser("fr-FR", { style: "currency", currency: "EUR", useGrouping: false })
  const grouped = new Intl.NumberFormat("fr-FR").format(1234)
  expect(parser.parse("1234,00 €")).toBe(1234)
  const space = grouped.charAt(1)
  expect(parser.parse(grouped)).toBe(1234)
  expect(parser.parse(`12${space}34`)).toBeNaN()
  expect(parser.isValidPartialNumber(`12${space}34`)).toBe(true)
  expect(parser.isValidPartialNumber(`12${space}3456`)).toBe(false)
})

test("recognizes accounting parentheses as one negative sign", () => {
  const parser = createNumberParser("en-US", { style: "currency", currency: "USD", currencySign: "accounting" })
  expect(parser.parse("($12.00)")).toBe(-12)
  expect(parser.isValidPartialNumber("($12.00)", 0)).toBe(false)
  expect(parser.isValidPartialNumber("($12")).toBe(true)
  expect(parser.parse("($12")).toBeNaN()
  expect(parser.parse("(-$12)")).toBeNaN()
})

test("handles unformatted exponents and localized scientific or engineering notation", () => {
  const plain = createNumberParser("en-US")
  expect(plain.parse("1.2e-7")).toBe(1.2e-7)
  expect(plain.isValidPartialNumber("1e")).toBe(false)

  for (const locale of ["en-US", "fa-IR", "sv-SE"]) {
    for (const notation of ["scientific", "engineering"] as const) {
      const options = { notation }
      const formatter = new Intl.NumberFormat(locale, options)
      const parser = createNumberParser(locale, options)

      for (const value of [0.000012, -0.000012, 1200]) {
        const text = formatter.format(value)
        expect(parser.parse(text), text).toBe(value)
        expect(parser.isValidPartialNumber(text), text).toBe(true)
      }
    }
  }
})

test("restores the magnitude associated with a compact label", () => {
  for (const locale of ["en-US", "en-IN", "fr-FR", "ja-JP"]) {
    for (const compactDisplay of ["short", "long"] as const) {
      const options = { notation: "compact", compactDisplay } as const
      const formatter = new Intl.NumberFormat(locale, options)
      const parser = createNumberParser(locale, options)

      for (const value of [1000, 1200, 12_000, 2_000_000, -2_000_000, 2_000_000_000_000]) {
        const text = formatter.format(value)
        expect(parser.parse(text), `${locale} ${text}`).toBe(value)
        expect(parser.isValidPartialNumber(text), text).toBe(true)
      }
    }
  }
})

test("parses percent at display scale and rejects misplaced signs", () => {
  const parser = createNumberParser("en-US", { style: "percent" })

  for (const input of ["", "-", "1-2%", "1+2%", "12+%", "1.2.3%"]) {
    expect(parser.parse(input)).toBeNaN()
  }

  expect(parser.isValidPartialNumber("0.5%")).toBe(false)
  expect(parser.parse("0.5%")).toBe(0.01)
  expect(parser.parse("-0%")).toBe(-0)
  expect(createNumberParser("en-US", { style: "percent", maximumFractionDigits: 2 }).parse(".5")).toBe(0.005)
})

test("honors percent precision and rounding options", () => {
  const cases: Array<[Intl.NumberFormatOptions, string, number]> = [
    [{ maximumFractionDigits: 2, roundingMode: "trunc" }, "1.2359%", 0.0123],
    [{ maximumFractionDigits: 2, roundingMode: "ceil" }, "-1.2359%", -0.0123],
    [{ maximumFractionDigits: 2, roundingMode: "halfEven" }, "1.225%", 0.0122],
    [{ minimumFractionDigits: 2, maximumFractionDigits: 2, roundingIncrement: 5 }, "1.2349%", 0.0125],
    [{ maximumSignificantDigits: 3 }, "0.00001234%", 1.23e-7],
    [{ maximumFractionDigits: 24 }, "0.000000000000000000000001%", 1e-26],
    [{ notation: "scientific" }, "1.2E3%", 12],
  ]

  for (const [options, input, expected] of cases) {
    const parser = createNumberParser("en-US", { style: "percent", ...options })
    expect(parser.parse(input), input).toBe(expected)
  }
})

test("reads decimal numbers and validates partial edits", () => {
  checkExamples("en-US", { style: "decimal" }, [
    ["10", 10],
    ["-10", -10],
    ["10.5", 10.5],
    ["-10.5", -10.5],
    [".5", 0.5],
    ["-.5", -0.5],
    ["1,000", 1000],
    ["-1,000", -1000],
    ["1,000,000", 1000000],
    ["-1,000,000", -1000000],
    ["+10", 10],
    ["−10", NaN],
    ["g", NaN],
    ["1abc", NaN],
    ["10", true],
    ["-10", true],
    ["-", true],
    ["10.5", true],
    ["-10.5", true],
    [".", true],
    [".5", true],
    [",", true],
    [",000", true],
    ["000,000", true],
    ["1,000", true],
    ["-1,000", true],
    ["1,000,000", true],
    ["-1,000,000", true],
    ["g", false],
    ["1abc", false],
    ["+", false],
    ["+10", false],
    ["−", false],
    ["−10", false],
    ["-", false, 0],
    ["-", false, 10],
    ["-10", false, 0],
    ["+", false, -10, -5],
    ["+", false, -10, 0],
    ["+10", false, -10, -5],
  ])

  checkExamples("ar", {}, [["1,234.5", 1234.5]])

  checkExamples("fr-FR", {}, [
    ["1.000", true],
    ["1.000", 1],
  ])

  checkExamples("fa-IR", {}, [
    ["۱.۲۳۴", true],
    ["۱.۲۳۴", 1.234],
  ])

  checkExamples("en-US", { signDisplay: "always", style: "decimal" }, [
    ["+10", 10],
    ["+", true],
    ["+10", true],
  ])

  checkExamples("fi-FI", { style: "decimal" }, [
    ["-10", -10],
    ["−10", -10],
    ["-", true],
    ["-10", true],
    ["−", true],
    ["−10", true],
  ])

  checkExamples("en-US", { useGrouping: false }, [
    ["1234,7", NaN],
    ["1234,7", false],
  ])

  checkExamples("de-DE", { useGrouping: false }, [
    ["1234.7", NaN],
    ["1234.7", false],
  ])

  checkExamples("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2, roundingIncrement: 2 }, [["10.00", 10]])

  checkExamples("ar-AE", { style: "decimal" }, [
    ["٫", true],
    ["٫٥", true],
    [".", true],
    [".5", true],
  ])
})

test("round-trips native separators across Arabic numbering-system formats", () => {
  const formats: Intl.NumberFormatOptions[] = [
    {},
    { useGrouping: false },
    { style: "currency", currency: "USD" },
    { style: "percent", maximumFractionDigits: 2 },
    { style: "unit", unit: "liter" },
  ]

  for (const locale of ["sd", "pa-u-nu-arab", "ur-u-nu-arab", "ar-u-nu-arab"]) {
    for (const options of formats) {
      const formatter = new Intl.NumberFormat(locale, options)
      expect(formatter.resolvedOptions().numberingSystem).toBe("arab")

      for (const value of [-1234.5, -0.25, 0.25]) {
        const input = formatter.format(value)
        checkExamples(locale, options, [
          [input, value],
          [input, true],
        ])
      }
    }
  }

  const usd = { style: "currency", currency: "USD" } as const
  checkExamples("sd", usd, [[new Intl.NumberFormat("sd", usd).format(12.5), 12.5]])
})

test("reads native Arabic separators and supported keyboard aliases", () => {
  const examples = [
    ["sd", "١٬٢٣٤.٥"],
    ["pa-u-nu-arab", "١,٢٣٤.٥"],
    ["ur-u-nu-arab", "١,٢٣٤،٥"],
    ["ar-u-nu-arab", "١٬٢٣٤٫٥"],
    ["ar-u-nu-arab", "١.٢٣٤,٥"],
    ["ar-u-nu-arab", "١.٢٣٤،٥"],
  ]

  for (const [locale, input] of examples) {
    checkExamples(locale, {}, [
      [input, 1234.5],
      ["-" + input, -1234.5],
      [input, true],
    ])
  }

  for (const locale of ["sv-SE", "nb-NO"]) {
    checkExamples(locale, {}, [
      ["١٢٣,٥", true],
      ["١٢٣,٥", 123.5],
      ["١٢٣،٥", 123.5],
    ])
  }
})

test("rejects non-native and mixed separators in Arabic numeral input", () => {
  const alternatives = [
    ["sd", ","],
    ["sd", "،"],
    ["pa-u-nu-arab", "،"],
  ]
  const formats: Intl.NumberFormatOptions[] = [
    {},
    { style: "currency", currency: "USD" },
    { style: "percent", maximumFractionDigits: 2 },
  ]

  for (const [locale, separator] of alternatives) {
    for (const options of formats) {
      for (const input of [`${separator}٥`, `١${separator}`, `١${separator}٢`, `١${separator}٢٣٤`]) {
        checkExamples(locale, options, [
          [input, NaN],
          [input, false],
          ["-" + input, NaN],
          ["-" + input, false],
        ])
      }
    }
  }

  const mixed = [
    ["sd", "١٬٢٣٤,٥"],
    ["sd", "١٬٢٣٤،٥"],
    ["pa-u-nu-arab", "١,٢٣٤،٥"],
    ["ur-u-nu-arab", "١.٢٣٤،٥"],
  ]

  for (const [locale, input] of mixed) {
    checkExamples(locale, {}, [
      [input, NaN],
      ["-" + input, NaN],
      [input, false],
    ])
  }
})

test("allows incomplete localized fractions during editing", () => {
  const examples = [
    ["sd", "."],
    ["pa-u-nu-arab", "."],
    ["ur-u-nu-arab", "،"],
    ["ar-u-nu-arab", "٫"],
    ["ar-u-nu-arab", ","],
    ["ar-u-nu-arab", "،"],
  ]

  for (const [locale, decimal] of examples) {
    checkExamples(locale, {}, [
      [decimal, true],
      ["-" + decimal, true],
      ["١" + decimal, true],
      [decimal, NaN],
      [decimal + "٥", 0.5],
      ["-" + decimal + "٥", -0.5],
      [`١${decimal}٢${decimal}`, false],
    ])
  }
})

test("reads unit labels and their plural forms", () => {
  checkExamples("pl-PL", { style: "unit", unit: "year", unitDisplay: "long" }, [
    ["1.1 roku", true],
    ["1.1 roku", 1.1],
    ["0 rok", 0],
    ["1 lat", 1],
    ["2 lata", 2],
    ["37 lata", 37],
    ["1,1 roku", 1.1],
  ])

  checkExamples("en-US", { style: "unit", unit: "inch" }, [
    ["23.5 in", 23.5],
    ["23.5 ft", NaN],
    ["23.5 i", NaN],
    ["10", true],
    ["10.5", true],
    ["10 in", true],
    ["10.5 in", true],
    ["10 i", false],
    ["10.5 i", false],
  ])

  checkExamples("en-US", { style: "unit", unit: "inch", unitDisplay: "narrow" }, [["23.5″", 23.5]])

  checkExamples("en-US", { style: "unit", unit: "inch", unitDisplay: "long" }, [
    ["23.5 inches", 23.5],
    ["1 inch", 1],
  ])

  checkExamples("en-US", { style: "unit", unit: "year", unitDisplay: "long" }, [
    ["0 years", 0],
    ["1 year", 1],
    ["2 years", 2],
    ["1.1 years", 1.1],
  ])

  checkExamples("fr-FR", { style: "unit", unit: "year", unitDisplay: "long" }, [
    ["1 an", 1],
    ["8 ans", 8],
    ["1,3 an", 1.3],
    ["2,4 ans", 2.4],
  ])

  checkExamples("ar-AE", { style: "unit", unit: "day", unitDisplay: "long" }, [
    ["يومان", 2],
    ["يوم", 1],
  ])
})

test("reads currencies and rejects unknown or partial labels", () => {
  checkExamples("en-US", { currency: "USD", style: "currency" }, [
    ["10.50", 10.5],
    ["$10.50", 10.5],
    ["€10.50", NaN],
    ["-$", false, 0],
    ["-$1", false, 0],
    ["10", true],
    ["10.5", true],
    ["$10", true],
    ["$10.5", true],
    ["(", false],
  ])

  checkExamples("en-US", { currency: "USD", currencyDisplay: "code", style: "currency" }, [
    ["USD 10.50", 10.5],
    ["EUR 10.50", NaN],
    ["EU 10.50", NaN],
    ["USD 10", true],
    ["US 10", false],
  ])

  checkExamples("en-US", { currency: "USD", currencyDisplay: "name", style: "currency" }, [
    ["10.50 US dollars", 10.5],
    ["10.50 euros", NaN],
    ["10.50 eur", NaN],
    ["10 US dollars", true],
    ["10 US d", false],
  ])

  checkExamples("ar-AE", { currency: "SAR", style: "currency" }, [["ر.س.\u200f 10.50", 10.5]])

  checkExamples("en-US", { currency: "USD", currencySign: "accounting", style: "currency" }, [
    ["(1.50)", -1.5],
    ["($1.50)", -1.5],
    ["-1.5", -1.5],
    ["-$1.50", -1.5],
    ["(", true],
    ["($10)", true],
    ["-", true],
    ["-10", true],
    ["-$10", true],
  ])

  checkExamples("en-US", { currency: "USD", currencyDisplay: "code", currencySign: "accounting", style: "currency" }, [
    ["(USD 1.50)", -1.5],
    ["USD -1.50", -1.5],
  ])

  checkExamples("de-CH", { currency: "CHF", style: "currency" }, [
    ["CHF 1’000.00", 1000],
    ["CHF 1'000.00", 1000],
    ["CHF 1'000.00", 1000],
  ])

  checkExamples("en-US", { currency: "USD", signDisplay: "always", style: "currency" }, [
    ["+$", false, -10, -5],
    ["+$1", false, -10, -5],
  ])

  checkExamples("ar-AE", { currency: "USD", currencySign: "accounting", style: "currency" }, [
    ["(\u061c", true],
    ["(\u061c10)", true],
    ["-", true],
    ["-10", true],
  ])
})

test("reads and validates percent values at display scale", () => {
  checkExamples("en-US", { style: "percent" }, [
    ["10%", 0.1],
    ["10.5%", 0.11],
    ["10", true],
    ["10.5", false],
    ["10%", true],
    ["10.5%", false],
    ["%", true],
    ["10 %", true],
  ])

  checkExamples("en-US", { minimumFractionDigits: 2, style: "percent" }, [
    ["10.5%", 0.105],
    ["10.5", true],
    ["10.5%", true],
  ])

  checkExamples("en-GB", { signDisplay: "always", style: "percent" }, [
    ["+10%", 0.1],
    ["+0%", 0],
    ["-10%", -0.1],
    ["-0%", -0],
  ])

  checkExamples("en-US", { minimumFractionDigits: 2, signDisplay: "exceptZero", style: "percent" }, [["+0.50%", 0.005]])

  checkExamples("en-GB", { signDisplay: "exceptZero", style: "percent" }, [
    ["+0.532%", 0.01],
    ["+0%", 0],
    ["0.532%", 0.01],
    ["-0.532%", -0.01],
  ])

  checkExamples("en-US", { maximumFractionDigits: 2, style: "percent" }, [
    ["10.5", true],
    ["10.5%", true],
  ])
})

test("round-trips formatted numbers with unusual precision and padding", () => {
  checkRoundTrip("pl-PL", { maximumSignificantDigits: 6, minimumSignificantDigits: 4, style: "unit", unit: "inch" }, [
    "60 049 cali",
  ])

  checkRoundTrip(
    "da-DK",
    { minimumSignificantDigits: 1, style: "unit", unit: "kilometer-per-hour", unitDisplay: "long" },
    ["1 kilometer i timen"],
  )

  checkRoundTrip("ar-AE", { maximumSignificantDigits: 1, minimumIntegerDigits: 4, style: "decimal" }, [
    "0,000.0000000000000002",
  ])

  checkRoundTrip("ar-AE-u-nu-latn", { currency: "USD", style: "currency" }, ["\u200f0.00 US$"])

  checkRoundTrip("ar-AE-u-nu-hanidec", { style: "decimal" }, ["〇"])

  checkRoundTrip("ar-AE-u-nu-beng", { maximumFractionDigits: 0, minimumIntegerDigits: 4, style: "decimal" }, ["০,০০০"])

  checkRoundTrip(
    "ar-AE-u-nu-latn",
    { maximumSignificantDigits: 1, minimumFractionDigits: 9, minimumIntegerDigits: 4, style: "percent" },
    ["0,001\u200e%\u200e"],
  )

  checkRoundTrip("ru-RU", { style: "percent", useGrouping: false }, ["0 %"])
})
test("keeps the locale’s grammar for digit-free edits", () => {
  const formats: Intl.NumberFormatOptions[] = [
    { style: "decimal" },
    { style: "unit", unit: "percent" },
    { style: "percent" },
  ]

  for (const locale of ["en-US", "ar-EG", "en-US-u-nu-arab", "ar-EG-u-nu-latn"]) {
    for (const format of formats) {
      const parser = createNumberParser(locale, { ...format, maximumFractionDigits: 0, signDisplay: "always" })
      const formatter = new Intl.NumberFormat(locale)
      const { numberingSystem } = formatter.resolvedOptions()
      const numbers = formatter.formatToParts(12_345.6)
      const decimal = numbers.find((part) => part.type === "decimal")?.value
      const group = numbers.find((part) => part.type === "group")?.value

      for (const input of ["", " ", ".", ",", "-", "-.", "+,"]) {
        const separator = input.at(-1)
        const isSeparator = separator === "." || separator === ","
        const isArabicGroupAlias = numberingSystem === "arab" && decimal === "٫" && separator === "."
        expect(parser.parse(input), `${locale} ${input}`).toBeNaN()
        expect(parser.isValidPartialNumber(input), `${locale} ${input}`).toBe(
          !isSeparator || separator === group || isArabicGroupAlias,
        )
      }
    }
  }
})

test("selects a numbering system from the digits in the edit", () => {
  checkExamples("en-US", { style: "unit", unit: "percent", maximumFractionDigits: 0 }, [
    ["12", 12],
    ["١٢", 12],
    ["一二", 12],
    ["१२", 12],
    ["১২", 12],
    ["１２", 12],
    ["۱۲", 12],
  ])

  checkExamples("en-US", {}, [
    ["١٫٢", 1.2],
    ["٫", true],
    ["一二.五", 12.5],
    ["१२३४", 1234],
    ["१२४,२", 1242],
    ["२.३५१", 2.351],
    ["১২৩", 123],
    ["১.২৫৩", 1.253],
    ["১২৮,৪", 1284],
  ])

  checkExamples("ar-AE", {}, [
    [" ", true],
    [".", true],
    ["12.5", 12.5],
    ["١٢", 12],
    ["٫", true],
    ["١٫٢", 1.2],
  ])
})

test("uses the runtime’s rounding-increment constraints", () => {
  const options = { roundingIncrement: 2 } as const
  const parse = () => createNumberParser("en-US", options).parse("10")

  const supportsIncrement = new Intl.NumberFormat("en-US").resolvedOptions().roundingIncrement != null

  if (supportsIncrement) {
    expect(parse).toThrow(RangeError)
  } else {
    expect(parse()).toBe(10)
  }
})

test("round-trips 2,000 seeded combinations of locale, numbering system, and precision", () => {
  const locales = [
    "ar-AE",
    "bg-BG",
    "cs-CZ",
    "da-DK",
    "de-DE",
    "el-GR",
    "en-US",
    "es-ES",
    "et-EE",
    "fi-FI",
    "fr-FR",
    "he-IL",
    "hr-HR",
    "it-IT",
    "ja-JP",
    "ko-KR",
    "lt-LT",
    "lv-LV",
    "nb-NO",
    "nl-NL",
    "pl-PL",
    "pt-BR",
    "pt-PT",
    "ro-RO",
    "ru-RU",
    "sk-SK",
    "sl-SI",
    "sr-SP",
    "sv-SE",
    "tr-TR",
    "uk-UA",
    "zh-CN",
    "zh-TW",
  ]
  const numberingSystems = ["latn", "arab", "hanidec", "deva", "beng"]
  const formats: Intl.NumberFormatOptions[] = [
    {},
    { style: "percent" },
    { style: "currency", currency: "USD", currencyDisplay: "symbol" },
    { style: "currency", currency: "EUR", currencyDisplay: "code" },
    { style: "currency", currency: "CNY", currencyDisplay: "name" },
    { style: "currency", currency: "JPY" },
    { style: "unit", unit: "inch", unitDisplay: "narrow" },
    { style: "unit", unit: "liter", unitDisplay: "short" },
    { style: "unit", unit: "kilometer-per-hour", unitDisplay: "long" },
  ]
  const precisions: Intl.NumberFormatOptions[] = [
    {},
    { maximumFractionDigits: 0 },
    { minimumFractionDigits: 2, maximumFractionDigits: 4 },
    { minimumFractionDigits: 9, maximumFractionDigits: 18 },
    { maximumSignificantDigits: 1 },
    { minimumSignificantDigits: 4, maximumSignificantDigits: 15 },
    { minimumIntegerDigits: 21 },
  ]

  let seed = 90210

  function sample() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  }

  function pick<T>(choices: T[]): T {
    return choices[Math.floor(sample() * choices.length)]
  }

  for (let i = 0; i < 2000; i++) {
    const locale = pick(locales)
    const numberingSystem = pick(numberingSystems)
    const options: Intl.NumberFormatOptions = {
      ...pick(formats),
      ...pick(precisions),
      useGrouping: sample() < 0.5,
      localeMatcher: sample() < 0.5 ? "lookup" : "best fit",
    }
    const value = (sample() - 0.5) * 10 ** (Math.floor(sample() * 31) - 15)
    const formatter = new Intl.NumberFormat(locale, { ...options, numberingSystem })
    const parser = createNumberParser(locale, options)
    const input = formatter.format(value)

    expect(
      formatter.format(parser.parse(input)),
      `${locale} ${numberingSystem} ${JSON.stringify(options)} ${input}`,
    ).toBe(input)
  }
})

test("reads localized decimal values, signs, and grouping", () => {
  checkExamples("en-US", {}, [
    ["1,234.56", 1234.56],
    ["١٬٢٣٤٫٥٦", 1234.56],
    ["一,二三四.五六", 1234.56],
    ["invalid", NaN],
    ["１，２３４．５６", 1234.56],
    ["۱۲۳۴", 1234],
    ["۱۲٫۳۴", 12.34],
    ["۱۲٬۳۴۵٫۶۷", 12345.67],
    ["1\u200e234.56", 1234.56],
    ["Infinity", NaN],
    ["-Infinity", NaN],
    ["∞", NaN],
    ["", NaN],
    ["   ", NaN],
    ["-", NaN],
    ["+", NaN],
    ["+1234", 1234],
    ["-1234", -1234],
    ["1٬234٫56", 1234.56],
    ["1\u202a234\u202c.56", 1234.56],
    [" +Infinity ", NaN],
    [" -∞ ", NaN],
    ["+Infinity", NaN],
    ["۹۸۷۶۵۴۳۲۱۰", 9876543210],
    ["０１２３４５６７８９", 123456789],
    ["٩٨٧٦٥٤٣٢١٠", 9876543210],
    ["九八七六五四三二一〇", 9876543210],
    ["零", 0],
    ["〇", 0],
  ])

  checkExamples("fr-FR", {}, [
    ["1 234,5", 1234.5],
    ["1 234,56", 1234.56],
    ["1 234,56", 1234.56],
    ["1 234,56", 1234.56],
    ["1 234,56", 1234.56],
  ])

  checkExamples("de-CH", {}, [
    ["1’234.56", 1234.56],
    ["1'234.56", 1234.56],
  ])

  checkExamples("de-DE", {}, [
    ["1.234,56", 1234.56],
    ["1.234.567,89", 1234567.89],
  ])

  checkExamples("bn-BD-u-nu-beng", {}, [
    ["১,২৩৪.৫", 1234.5],
    ["-১,২৩৪.৫", -1234.5],
    ["০.০৭", 0.07],
    ["1234.5", 1234.5],
  ])

  checkExamples("as-IN-u-nu-beng", {}, [
    ["১,২৩৪.৫", 1234.5],
    ["-১,২৩৪.৫", -1234.5],
    ["০.০৭", 0.07],
  ])

  checkExamples("mr-IN-u-nu-deva", {}, [
    ["१,२३४.५", 1234.5],
    ["-१,२३४.५", -1234.5],
    ["०.०७", 0.07],
    ["-12", -12],
  ])

  checkExamples("ne-NP-u-nu-deva", {}, [
    ["१,२३४.५", 1234.5],
    ["-१,२३४.५", -1234.5],
    ["०.०७", 0.07],
  ])

  checkExamples("my-MM-u-nu-mymr", {}, [
    ["၁,၂၃၄.၅", 1234.5],
    ["-၁,၂၃၄.၅", -1234.5],
    ["၀.၀၇", 0.07],
  ])

  checkExamples("dz-BT-u-nu-tibt", {}, [
    ["༡,༢༣༤.༥", 1234.5],
    ["-༡,༢༣༤.༥", -1234.5],
    ["༠.༠༧", 0.07],
  ])

  checkExamples("en-US-u-nu-thai", {}, [
    ["๑,๒๓๔.๕", 1234.5],
    ["-๑,๒๓๔.๕", -1234.5],
    ["๐.๐๗", 0.07],
  ])

  checkExamples("en-US", { numberingSystem: "deva" }, [["१,२३४.५", 1234.5]])

  checkExamples("ee", {}, [["1,234,567.89", 1234567.89]])

  checkExamples("ur", { numberingSystem: "arab" }, [["١،٥", 1.5]])

  checkExamples("de-DE", { numberingSystem: "arab" }, [["21,7", 21.7]])
})

test("reads explicit percent formats across numeral systems", () => {
  checkExamples("en-US", { style: "percent" }, [
    ["12%", 0.12],
    ["١٢٪", 0.12],
    ["一二%", 0.12],
    ["1e-7%", 1e-9],
    ["1%2", 0.12],
    ["１２％", 0.12],
    ["۱۲٪", 0.12],
    ["\u200e12\u200f%", 0.12],
    ["12％", 0.12],
    ["12﹪", 0.12],
    ["12٪", 0.12],
    ["0.%25", 0],
    ["\u202a12\u202c%", 0.12],
  ])

  checkExamples("tr-TR", { maximumFractionDigits: 2, style: "percent" }, [["%1,23", 0.0123]])

  checkExamples("ar-EG", { maximumFractionDigits: 2, notation: "scientific", style: "percent" }, [
    ["١٫٢٣أس\u061c-٤٪\u061c", 1.23e-6],
    ["١٫٢٣أس\u061c-١٠٪\u061c", 1.23e-12],
  ])

  checkExamples("fa-IR", { maximumFractionDigits: 2, notation: "scientific", style: "percent" }, [
    ["۱٫۲۳×۱۰^\u200e−۴٪", 1.23e-6],
    ["۱٫۲۳×۱۰^\u200e−۱۰٪", 1.23e-12],
  ])

  checkExamples("eu-ES", { style: "percent" }, [
    ["% 14", 0.14],
    ["−% 14", -0.14],
    ["−% 14", -0.14],
    ["−% 14", -0.14],
  ])

  checkExamples("bn-BD-u-nu-beng", { maximumFractionDigits: 1, style: "percent" }, [["১২.৫%", 0.125]])

  checkExamples("as-IN-u-nu-beng", { maximumFractionDigits: 1, style: "percent" }, [["১২.৫%", 0.125]])

  checkExamples("mr-IN-u-nu-deva", { maximumFractionDigits: 1, style: "percent" }, [["१२.५%", 0.125]])

  checkExamples("ne-NP-u-nu-deva", { maximumFractionDigits: 1, style: "percent" }, [["१२.५%", 0.125]])

  checkExamples("my-MM-u-nu-mymr", { maximumFractionDigits: 1, style: "percent" }, [["၁၂.၅%", 0.125]])

  checkExamples("dz-BT-u-nu-tibt", { maximumFractionDigits: 1, style: "percent" }, [["༡༢.༥ %", 0.125]])

  checkExamples("en-US-u-nu-thai", { maximumFractionDigits: 1, style: "percent" }, [["๑๒.๕%", 0.125]])

  checkExamples("en-US", { style: "percent", unit: "percent" }, [["13%", 0.13]])
})

test("reads unit labels and compound units", () => {
  checkExamples("en-US", { style: "unit", unit: "percent" }, [
    ["12%", 12],
    ["1%2", 12],
  ])

  checkExamples("en-US", { style: "unit", unit: "percent", unitDisplay: "long" }, [["12%", 12]])

  checkExamples("en-US", { style: "unit", unit: "kilogram" }, [["12 kg", 12]])

  checkExamples("pl-PL", { style: "unit", unit: "celsius" }, [
    ["1 st. C", 1],
    ["2 st. C", 2],
    ["5 st. C", 5],
    ["21,5 st. C", 21.5],
    ["-21,5 st. C", -21.5],
    ["1234,5 st. C", 1234.5],
    ["21,7 st. C", 21.7],
    ["-21,7 st. C", -21.7],
  ])

  checkExamples("pl-PL", { style: "unit", unit: "hour" }, [
    ["1 godz.", 1],
    ["2 godz.", 2],
    ["5 godz.", 5],
    ["21,5 godz.", 21.5],
    ["-21,5 godz.", -21.5],
    ["1234,5 godz.", 1234.5],
  ])

  checkExamples("pl-PL", { style: "unit", unit: "week" }, [
    ["1 tydz.", 1],
    ["2 tyg.", 2],
    ["5 tyg.", 5],
    ["21,5 tyg.", 21.5],
    ["-21,5 tyg.", -21.5],
    ["1234,5 tyg.", 1234.5],
  ])

  checkExamples("fr-FR", { style: "unit", unit: "week" }, [
    ["1 sem.", 1],
    ["2 sem.", 2],
    ["5 sem.", 5],
    ["21,5 sem.", 21.5],
    ["-21,5 sem.", -21.5],
    ["1 234,5 sem.", 1234.5],
    ["2,5 sem.", 2.5],
  ])

  checkExamples("de-CH", { style: "unit", unit: "hour" }, [
    ["1 Std.", 1],
    ["2 Std.", 2],
    ["5 Std.", 5],
    ["21.5 Std.", 21.5],
    ["-21.5 Std.", -21.5],
    ["1'234.5 Std.", 1234.5],
  ])

  checkExamples("da-DK", { style: "unit", unit: "month" }, [
    ["1 md.", 1],
    ["2 mdr.", 2],
    ["5 mdr.", 5],
    ["21,5 mdr.", 21.5],
    ["-21,5 mdr.", -21.5],
    ["1.234,5 mdr.", 1234.5],
  ])

  checkExamples("ru-RU", { style: "unit", unit: "yard" }, [
    ["1 ярд", 1],
    ["2 ярд.", 2],
    ["5 ярд.", 5],
    ["21,5 ярд.", 21.5],
    ["-21,5 ярд.", -21.5],
    ["1 234,5 ярд.", 1234.5],
  ])

  checkExamples("ru-RU", { style: "unit", unit: "fluid-ounce" }, [
    ["1 ам. жидк. унц.", 1],
    ["2 ам. жидк. унц.", 2],
    ["5 ам. жидк. унц.", 5],
    ["21,5 ам. жидк. унц.", 21.5],
    ["-21,5 ам. жидк. унц.", -21.5],
    ["1 234,5 ам. жидк. унц.", 1234.5],
  ])

  checkExamples("en-US", { style: "unit", unit: "kilometer-per-hour" }, [
    ["1 km/h", 1],
    ["2 km/h", 2],
    ["5 km/h", 5],
    ["21.5 km/h", 21.5],
    ["-21.5 km/h", -21.5],
    ["1,234.5 km/h", 1234.5],
    ["12 km/h", 12],
  ])

  checkExamples("en-US", { style: "unit", unit: "mile-per-hour" }, [
    ["1 mph", 1],
    ["2 mph", 2],
    ["5 mph", 5],
    ["21.5 mph", 21.5],
    ["-21.5 mph", -21.5],
    ["1,234.5 mph", 1234.5],
  ])

  checkExamples("ga", { style: "unit", unit: "acre", unitDisplay: "long" }, [["7 n-acra", 7]])

  checkExamples("ak", { style: "unit", unit: "gram", unitDisplay: "long" }, [
    ["grame 0", 0],
    ["grame 1", 1],
    ["grame -1", -1],
    ["5 g", 5],
  ])

  checkExamples("pl-PL", { style: "unit", unit: "celsius-per-percent" }, [["0,01 st. C/%", 0.01]])

  checkExamples("ar-EG", { style: "unit", unit: "percent", unitDisplay: "long" }, [["٢٪", 2]])

  checkExamples("en-US", { style: "unit", unit: "meter-per-second" }, [["12 m/s", 12]])
})

test("rejects ambiguous, incomplete, or unexpected text", () => {
  checkExamples("en-US", {}, [
    ["12‰", NaN],
    ["12؉", NaN],
    ["1234−", NaN],
    ["＋1234", NaN],
    ["1234＋", NaN],
    ["1e-7‰", NaN],
    ["1.234.567.89", NaN],
    ["1.234.567,89", NaN],
    ["1234+", NaN],
    ["1234-", NaN],
    ["﹢123", NaN],
    ["0.,25", NaN],
    ["0.，25", NaN],
    ["0.٬25", NaN],
    [".0".repeat(40000) + ".5", NaN],
    ["1..5", NaN],
    ["123..456..789.01", NaN],
    ["....5", NaN],
  ])

  checkExamples("fr-FR", {}, [
    ["1 234,5−", NaN],
    ["1.234.567,89", NaN],
  ])

  checkExamples("pl-PL", { style: "unit", unit: "celsius" }, [["21,7 st.", NaN]])

  checkExamples("en-US", { currency: "USD", currencySign: "accounting", style: "currency" }, [
    ["($14.00)-", NaN],
    ["($14.00", NaN],
    ["(14", NaN],
  ])

  checkExamples("en-US", { style: "unit", unit: "kilogram" }, [
    ["12 kg-", NaN],
    ["12%", NaN],
  ])

  checkExamples("de-DE", { currency: "USD", currencyDisplay: "code", style: "currency" }, [["12,00 USD-", NaN]])

  checkExamples("zh", {}, [["一二-", NaN]])

  checkExamples("en-US", { notation: "scientific" }, [["1.3E-", NaN]])

  checkExamples("de-DE", { currency: "USD", currencyDisplay: "name", style: "currency" }, [
    ["12,00 US-", NaN],
    ["12,00-", NaN],
  ])

  checkExamples("en-US", { currency: "USD", style: "currency" }, [["$5.,00", NaN]])

  checkExamples("de-CH", {}, [["0.'25", NaN]])
})

test("reads currencies and accounting values", () => {
  checkExamples("en-US", { currency: "USD", style: "currency" }, [
    ["$1,234.56", 1234.56],
    ["($14.00)", NaN],
  ])

  checkExamples(
    "en-US",
    { currency: "EUR", currencyDisplay: "code", maximumFractionDigits: 2, notation: "scientific", style: "currency" },
    [["EUR 1.23E4", 12300]],
  )

  checkExamples("en-US", { currency: "EUR", style: "currency" }, [["€1,234.56", 1234.56]])

  checkExamples("fr-FR", { currency: "EUR", style: "currency" }, [["1 234,56 €", 1234.56]])

  checkExamples("pt-BR", { currency: "BRL", style: "currency" }, [
    ["R$ 13,50", 13.5],
    ["-R$ 13,50", -13.5],
    ["-R$ 14,00", -14],
    ["-R$ 14,00", -14],
    ["-R$ 1.234,567", -1234.567],
    ["R$ 1.234,567", 1234.567],
  ])

  checkExamples("pt-BR", { currency: "USD", style: "currency" }, [
    ["US$ 13,50", 13.5],
    ["-US$ 13,50", -13.5],
    ["-US$ 13,00", -13],
  ])

  checkExamples("pt-BR", { currency: "EUR", style: "currency" }, [
    ["€ 13,50", 13.5],
    ["-€ 13,50", -13.5],
    ["-€ 13", -13],
  ])

  checkExamples("en-US", { currency: "CHF", style: "currency" }, [
    ["CHF 13.50", 13.5],
    ["-CHF 13.50", -13.5],
    ["-CHF 13.50", -13.5],
  ])

  checkExamples("bn-BD-u-nu-beng", { currency: "USD", style: "currency" }, [
    ["১,২৩৪.৫০ US$", 1234.5],
    ["-১,২৩৪.৫০ US$", -1234.5],
    ["০.০৭ US$", 0.07],
  ])

  checkExamples("as-IN-u-nu-beng", { currency: "USD", style: "currency" }, [
    ["US$ ১,২৩৪.৫০", 1234.5],
    ["-US$ ১,২৩৪.৫০", -1234.5],
    ["US$ ০.০৭", 0.07],
  ])

  checkExamples("mr-IN-u-nu-deva", { currency: "USD", style: "currency" }, [
    ["$१,२३४.५०", 1234.5],
    ["-$१,२३४.५०", -1234.5],
    ["$०.०७", 0.07],
  ])

  checkExamples("ne-NP-u-nu-deva", { currency: "USD", style: "currency" }, [
    ["US$ १,२३४.५०", 1234.5],
    ["-US$ १,२३४.५०", -1234.5],
    ["US$ ०.०७", 0.07],
  ])

  checkExamples("my-MM-u-nu-mymr", { currency: "USD", style: "currency" }, [
    ["၁,၂၃၄.၅၀ US$", 1234.5],
    ["-၁,၂၃၄.၅၀ US$", -1234.5],
    ["၀.၀၇ US$", 0.07],
  ])

  checkExamples("dz-BT-u-nu-tibt", { currency: "USD", style: "currency" }, [
    ["US$༡,༢༣༤.༥༠", 1234.5],
    ["-US$༡,༢༣༤.༥༠", -1234.5],
    ["US$༠.༠༧", 0.07],
  ])

  checkExamples("en-US-u-nu-thai", { currency: "USD", style: "currency" }, [
    ["$๑,๒๓๔.๕๐", 1234.5],
    ["-$๑,๒๓๔.๕๐", -1234.5],
    ["$๐.๐๗", 0.07],
  ])

  checkExamples("en-US", { currency: "USD", currencySign: "accounting", style: "currency" }, [
    ["($13.00)", -13],
    ["$13.00", 13],
    ["($14.00)", -14],
    ["(14)", -14],
    ["(", NaN],
  ])

  checkExamples("fr-FR", { currency: "EUR", currencySign: "accounting", style: "currency" }, [
    ["(13,00 €)", -13],
    ["13,00 €", 13],
  ])

  checkExamples("ja-JP", { currency: "JPY", currencySign: "accounting", style: "currency" }, [
    ["(￥13)", -13],
    ["￥13", 13],
  ])

  checkExamples("ar", { currency: "USD", currencySign: "accounting", style: "currency" }, [
    ["(\u061c13.00 US$)", -13],
    ["\u061c13.00 US$", 13],
  ])

  checkExamples("de-DE", { currency: "EUR", currencySign: "accounting", style: "currency" }, [
    ["-13,00 €", -13],
    ["13,00 €", 13],
  ])

  checkExamples("si", { currency: "AMD", currencyDisplay: "name", style: "currency" }, [
    ["ආර්මේනියානු ඩ්\u200dරෑම්12.50", 12.5],
  ])

  checkExamples("ee", { currency: "USD", style: "currency" }, [["US$1,234,567.89", 1234567.89]])
})

test("reads scientific notation and localized exponent separators", () => {
  checkExamples("ar-EG", { maximumFractionDigits: 2, notation: "scientific" }, [["١٫٢٣أس٤", 12300]])

  checkExamples("fa-IR", { maximumFractionDigits: 2, notation: "scientific" }, [["۱٫۲۳×۱۰^۴", 12300]])

  checkExamples("fa-IR", { notation: "scientific" }, [["1.235×10^3", 1235]])

  checkExamples("de-DE", { notation: "compact" }, [["10.001", 10001]])

  checkExamples("de-CH", { notation: "compact" }, [["10'001", 10001]])
})

test("derives locale separators and numeral values without accepting unrelated symbols", () => {
  const parser = createNumberParser("en-US")
  expect(parser.parse("1,234.5")).toBe(1234.5)

  for (const digit of ["0", "٠", "۰", "０", "零", "〇"]) {
    expect(parser.parse(digit), digit).toBe(0)
  }

  for (const digit of ["9", "٩", "۹", "９", "九"]) {
    expect(parser.parse(digit), digit).toBe(9)
  }

  for (const input of [".", ",", "-", "+", "%", "٫", "a", " ", "$1", "1 kg", "12%"]) {
    expect(parser.parse(input), input).toBeNaN()
  }
})

test("keeps the largest finite percent and rejects percent overflow", () => {
  const options = { style: "percent", maximumFractionDigits: 2 } as const
  const parser = createNumberParser("en-US", options)
  const text = new Intl.NumberFormat("en-US", options).format(Number.MAX_VALUE)

  expect(parser.parse(text)).toBe(Number.MAX_VALUE)
  expect(parser.parse("1e400%")).toBeNaN()
})

function displayedNumber(parts: Intl.NumberFormatPart[], digits: Map<string, string>, percent: boolean) {
  let mantissa = ""
  let exponent = ""
  let negative = false

  const ascii = (text: string) => Array.from(text, (char) => digits.get(char) ?? char).join("")

  for (const { type, value } of parts) {
    switch (type) {
      case "integer":
      case "fraction":
        mantissa += ascii(value)
        break
      case "decimal":
        mantissa += "."
        break
      case "exponentInteger":
        exponent += ascii(value)
        break
      case "exponentMinusSign":
        exponent = "-"
        break
      case "minusSign":
        negative = true
        break
      case "literal":
        negative ||= value.includes("(")
        break
    }
  }

  const power = Number(exponent) - (percent ? 2 : 0)
  return Number(`${negative ? "-" : ""}${mantissa}e${power}`)
}

test("recovers the exact displayed value across locales and formats", () => {
  const locales = [
    "en-US",
    "en-IN",
    "de-DE",
    "de-CH",
    "fr-FR",
    "fr-CH",
    "es-ES",
    "pt-BR",
    "it-IT",
    "nl-NL",
    "pl-PL",
    "ru-RU",
    "uk-UA",
    "cs-CZ",
    "sv-SE",
    "nb-NO",
    "fi-FI",
    "tr-TR",
    "el-GR",
    "he-IL",
    "ar-EG",
    "ar-SA",
    "fa-IR",
    "ur-PK",
    "hi-IN",
    "bn-BD-u-nu-beng",
    "mr-IN-u-nu-deva",
    "th-TH-u-nu-thai",
    "my-MM-u-nu-mymr",
    "zh-CN",
    "zh-CN-u-nu-hanidec",
    "ja-JP",
    "ko-KR",
    "vi-VN",
    "id-ID",
    "sw-KE",
    "eu-ES",
    "ee",
    "fy",
    "ga",
  ]
  const options: Intl.NumberFormatOptions[] = [
    {},
    { maximumFractionDigits: 2 },
    { maximumFractionDigits: 0 },
    { maximumSignificantDigits: 3 },
    { useGrouping: false },
    { style: "percent" },
    { style: "percent", maximumFractionDigits: 1 },
    { notation: "scientific" },
    { notation: "engineering" },
    { notation: "compact" },
    { signDisplay: "exceptZero" },
    { numberingSystem: "arab" },
    { numberingSystem: "deva" },
    { style: "currency", currency: "USD" },
    { style: "currency", currency: "EUR" },
    { style: "currency", currency: "JPY" },
    { style: "currency", currency: "BRL" },
    { style: "currency", currency: "CHF", currencyDisplay: "code" },
    { style: "currency", currency: "USD", currencyDisplay: "name" },
    { style: "currency", currency: "USD", currencySign: "accounting" },
    { style: "currency", currency: "EUR", currencySign: "accounting" },
    { style: "unit", unit: "kilogram" },
    { style: "unit", unit: "celsius" },
    { style: "unit", unit: "kilometer-per-hour", unitDisplay: "long" },
    { style: "unit", unit: "foot", unitDisplay: "long" },
    { style: "unit", unit: "day", unitDisplay: "long" },
    { style: "unit", unit: "liter", unitDisplay: "narrow" },
  ]
  const values = [0, 1, 2, 5, 1.5, 21.7, 1234.5, 10001, 123456.7, 1234567.891, 0.05, -1, -21.7, -1234.5, -123456.7]

  for (const locale of locales) {
    for (const format of options) {
      const parser = createNumberParser(locale, format)
      const formatter = new Intl.NumberFormat(locale, format)
      const { numberingSystem, style } = formatter.resolvedOptions()
      const digitFormatter = new Intl.NumberFormat("en-US", { numberingSystem, useGrouping: false })
      const digits = new Map(Array.from({ length: 10 }, (_, digit) => [digitFormatter.format(digit), String(digit)]))

      for (const value of values) {
        const parts = formatter.formatToParts(value)
        if (!parts.some((part) => part.type === "integer") || parts.some((part) => part.type === "compact")) continue

        const input = formatter.format(value)
        const context = `${locale} ${JSON.stringify(format)} ${JSON.stringify(input)}`
        const expected = displayedNumber(parts, digits, style === "percent")
        expect(parser.parse(input), context).toBe(expected)

        if (value > 0 && !parts.some((part) => part.type === "plusSign")) {
          expect(parser.parse("-" + input), context).toBe(-expected)

          const negative = formatter.formatToParts(-value)
          const suffix = negative.at(-1)
          const supportsTrailingMinus = suffix?.type === "minusSign"
          expect(parser.parse(input + "-"), context).toBe(supportsTrailingMinus ? -expected : NaN)
        }
      }
    }
  }
})

test("reads a correctly grouped paste when the display omits grouping", () => {
  checkExamples("en-US", { useGrouping: false }, [
    ["1,234.56", 1234.56],
    ["1,234,567.89", 1234567.89],
    ["100,000.00", 100000],
    ["-1,234", -1234],
    ["12,34.56", NaN],
    ["1,2,3", NaN],
    ["1,", true],
    ["1,23", true],
    ["1,23", NaN],
    ["1234,", false],
    ["1,2345", false],
  ])
  checkExamples("de-DE", { useGrouping: false }, [
    ["1.234,5", 1234.5],
    ["1.234.567", 1234567],
    ["1234.7", NaN],
  ])
  checkExamples("de-DE", { style: "currency", currency: "EUR", useGrouping: false }, [["12.345,67 €", 12345.67]])
  checkExamples("de-DE", { style: "unit", unit: "kilogram", useGrouping: false }, [["12.345 kg", 12345]])
})

test("reads a grouped paste by the locale's own group sizes", () => {
  checkExamples("en-IN", { useGrouping: false }, [
    ["12,34,567", 1234567],
    ["1,234,567", NaN],
  ])
  // A locale that leaves four-digit numbers ungrouped still accepts a pasted group
  checkExamples("es-ES", { useGrouping: false }, [["1.234", 1234]])
})

test("reads a grouped paste by the field's style and numbering system", () => {
  // Bengali groups a percent in threes with its own digits but in Indian style with Latin digits
  const percent = new Intl.NumberFormat("bn", { style: "percent" }).format(123456789.13)
  checkExamples("bn", { style: "percent", useGrouping: false }, [[percent, 123456789.13]])
  checkExamples("mr-IN", { style: "percent", useGrouping: false }, [["१२,३४५,६७८,९१३%", 123456789.13]])
})

test("reads a plain number pasted into a currency field that groups differently", () => {
  checkExamples("en-IN", { style: "currency", currency: "USD", currencySign: "accounting", useGrouping: false }, [
    ["12,34,56,789.125", 123456789.125],
    ["-12,34,56,789.125", -123456789.125],
  ])
})

test("reads a plain number pasted into a currency field with different separators", () => {
  // These locales write currency with a dot decimal but plain numbers with a comma
  checkExamples("en-DE", { style: "currency", currency: "USD" }, [
    ["US$1,234.50", 1234.5],
    ["123.456.789,125", 123456789.125],
  ])
  checkExamples("fr-CH", { style: "currency", currency: "USD" }, [["123'456'789,125", 123456789.125]])
  checkExamples("en-CZ", { style: "currency", currency: "EUR" }, [
    [new Intl.NumberFormat("en-CZ").format(123456789.125), 123456789.125],
  ])
  checkExamples("en-CZ", { style: "currency", currency: "EUR", useGrouping: false }, [
    [new Intl.NumberFormat("en-CZ").format(123456789.125), 123456789.125],
  ])
  // Latin digits pasted into a field that shows Arabic-Indic digits
  checkExamples("en-BE", { style: "currency", currency: "EUR", numberingSystem: "arab" }, [
    ["123.456.789,125", 123456789.125],
  ])
})

test("reads a minus sign pasted into an accounting currency field", () => {
  checkExamples("et-EE", { style: "currency", currency: "EUR", currencySign: "accounting" }, [
    ["−123 456 789,125", -123456789.125],
  ])
})

test("rejects spaces mixed with another group mark instead of dropping them", () => {
  checkExamples("en-US", {}, [
    ["1 234", 1234],
    ["1 234,5", NaN],
  ])
})

test("reads a point as the decimal when the locale doesn't group with it", () => {
  const swedish = createNumberParser("sv-SE")
  expect(swedish.isValidPartialNumber("10.")).toBe(true)
  expect(swedish.parse("10.5")).toBe(10.5)
  expect(swedish.parse("-10.5")).toBe(-10.5)
  expect(createNumberParser("fr-FR").parse("10.5")).toBe(10.5)
  expect(createNumberParser("ur-u-nu-arab").parse("١.٥")).toBe(1.5)
  expect(createNumberParser("sv-SE", { style: "currency", currency: "SEK" }).parse("10.5")).toBe(10.5)
})

test("keeps a point as the group in locales that group with it", () => {
  const german = createNumberParser("de-DE")
  expect(german.parse("1.234")).toBe(1234)
  expect(german.parse("1.234,5")).toBe(1234.5)
})

test("rejects a point and a decimal comma together when neither groups", () => {
  const swedish = createNumberParser("sv-SE")
  expect(swedish.isValidPartialNumber("1,234.5")).toBe(false)
  expect(swedish.isValidPartialNumber("1.234,5")).toBe(false)
})
