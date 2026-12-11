import { getNumberFormat } from "@zag-js/utils/i18n"
import { toHalfWidth } from "./text"
import type { Mask, MaskCleanResult, MaskFormatResult, MaskPrepareDetails } from "./types"

export interface NumberMaskOptions {
  /** The locale that writes the number. @default "en-US" */
  locale?: string | undefined
  /** How the number is written: `style`, `currency`, `maximumFractionDigits`, `useGrouping`, `signDisplay` */
  formatOptions?: Intl.NumberFormatOptions | undefined
  /** Whether a minus sign is accepted. Typing it again flips the sign back. @default false */
  allowNegative?: boolean | undefined
}

interface Template {
  prefix: string
  suffix: string
  /** Where the minus sits in `prefix`, or in `suffix` past the number */
  minusOffset: number
}

const LATIN_DIGITS = "0123456789"
const MINUS_SIGNS = ["-", "−", "–"]
const SPACES = [" ", " ", " "]
const APOSTROPHES = ["'", "’"]
const DECIMAL_ALIASES = [".", ","]

const WHITESPACE = /\s/
const LEADING_ZEROS = /^0+(?=\d)/
const ENDS_WITH_DIGIT = /\d$/
const NON_ZERO = /[1-9]/
const DIGIT_MARK = /(?<=\p{Nd})[.,](?=\p{Nd})/gu
const LEADING_DIGITS = /^\p{Nd}+/u
const MARKS = /[.,]/g

// Where `0` sits in the digit blocks keyboards type besides the locale's own: Arabic-Indic, Persian, Devanagari,
// Bengali, Gurmukhi, Gujarati, Tamil, Telugu, Kannada, Malayalam, Thai, Lao, Tibetan, Myanmar, Khmer
const DIGIT_ZEROS = [
  0x0660, 0x06f0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0be6, 0x0c66, 0x0ce6, 0x0d66, 0x0e50, 0x0ed0, 0x0f20, 0x1040,
  0x17e0,
]

/**
 * A mask that formats a number as it's typed, in the locale's grouping, digits and currency: `$1,234.56`,
 * `1.234,56 €`. Its raw value is an exact decimal string with Latin digits (`"1234.56"`), never a `number`,
 * so nothing is rounded.
 */
export function createNumberMask(options: NumberMaskOptions = {}): Mask {
  const { locale = "en-US", formatOptions = {}, allowNegative = false } = options

  // Formatters are cached by locale and options, so a mask made on every render stays cheap
  const formatter = getNumberFormat(locale, {
    ...formatOptions,
    notation: "standard",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })

  const { numberingSystem } = formatter.resolvedOptions()
  const grouping = getNumberFormat(locale, {
    numberingSystem,
    useGrouping: formatOptions.useGrouping ?? "auto",
    maximumFractionDigits: 0,
  })

  const maxFractionDigits = getNumberFormat(locale, formatOptions).resolvedOptions().maximumFractionDigits ?? 0
  const decimal = getDecimalSymbol(locale, numberingSystem)
  const digits = Array.from(LATIN_DIGITS, (digit) => grouping.format(Number(digit)))

  const positive = getTemplate(formatter.formatToParts(1))
  const negative = getTemplate(formatter.formatToParts(-1))
  const minusText = getMinusText(formatter.formatToParts(-1))

  const minusSigns = new Set(MINUS_SIGNS)
  const negativeMarker = getNegativeMarker(formatter.formatToParts(-1), positive)
  if (negativeMarker) minusSigns.add(negativeMarker)

  // Characters the formatted text holds besides the number: read past without refusing them
  const skipped = new Set([
    ...SPACES,
    ...APOSTROPHES,
    ...positive.prefix,
    ...positive.suffix,
    ...negative.prefix,
    ...negative.suffix,
  ])
  for (const part of grouping.formatToParts(1234567)) {
    if (part.type === "group") skipped.add(part.value)
  }
  for (const sign of minusSigns) skipped.delete(sign)
  skipped.delete(decimal)

  // `.` or `,` is also the decimal mark when the locale doesn't group with it, as in `ar-EG` or `fr-FR`
  const decimals = new Set([decimal, ...DECIMAL_ALIASES.filter((char) => !skipped.has(char))])

  function toLatinDigit(char: string) {
    if (char >= "0" && char <= "9") return char
    const index = digits.indexOf(char)
    if (index !== -1) return LATIN_DIGITS[index]
    return getDigitValue(char)
  }

  function clean(text: string): MaskCleanResult {
    let integer = ""
    let fraction = ""
    let hasDecimal = false
    let minusCount = 0
    let rejected = ""

    for (const char of toHalfWidth(text)) {
      const digit = toLatinDigit(char)

      if (digit !== undefined) {
        if (!hasDecimal) integer += digit
        else if (fraction.length < maxFractionDigits) fraction += digit
        else rejected += char
      } else if (decimals.has(char) && !hasDecimal) {
        // Read even with no fraction allowed, so the digits after it are refused rather than joined (`¥1234.56`)
        hasDecimal = true
        if (maxFractionDigits === 0) rejected += char
      } else if (minusSigns.has(char) && allowNegative) {
        minusCount++
      } else if (!skipped.has(char) && !WHITESPACE.test(char)) {
        rejected += char
      }
    }

    // Leading zeros stay while editing, so deleting the `1` of `1,000` and typing `2` gives `2,000`. `finish` drops them
    const sign = minusCount % 2 === 1 ? "-" : ""
    const point = hasDecimal && maxFractionDigits > 0 ? "." + fraction : ""

    return { raw: sign + integer + point, rejected }
  }

  function format(raw: string): MaskFormatResult {
    if (!raw) return { value: "", positions: [] }

    // A lone minus shows as itself, without the currency around it
    if (raw === "-") return { value: minusText, positions: [0] }

    const isNegative = raw.startsWith("-")
    const body = isNegative ? raw.slice(1) : raw
    const [integer, fraction] = body.split(".")
    const template = isNegative ? negative : positive

    const positions: number[] = []
    let value = template.prefix

    if (isNegative) positions.push(template.minusOffset)

    if (integer) {
      const grouped = groupInteger(integer)
      for (const index of grouped.positions) positions.push(value.length + index)
      value += grouped.value
    }

    if (fraction !== undefined) {
      positions.push(value.length)
      value += decimal

      for (const digit of fraction) {
        positions.push(value.length)
        value += digits[Number(digit)]
      }
    }

    // A minus written after the number sits past it
    if (isNegative && template.minusOffset >= template.prefix.length) {
      positions[0] = value.length + template.minusOffset - template.prefix.length
    }

    value += template.suffix

    return { value, positions }
  }

  function isComplete(raw: string) {
    return ENDS_WITH_DIGIT.test(raw)
  }

  function prepare(data: string, details: MaskPrepareDetails) {
    if (details.replacesAll && details.inputType !== "insertText") {
      return toLocaleDecimal(data, decimal, maxFractionDigits)
    }

    if (details.inputType !== "insertText" || !isDecimalKey(data)) return data

    // A second mark is turned down rather than moving the first
    if (clean(details.text).raw.includes(".")) return ""

    // Numeric keypads send `.` whatever the locale
    return decimal
  }

  function isDecimalKey(data: string) {
    return data === "." || decimals.has(data)
  }

  function finish(raw: string) {
    const isNegative = raw.startsWith("-")
    const body = isNegative ? raw.slice(1) : raw
    const [whole, fraction] = body.split(".")

    let integer = whole.replace(LEADING_ZEROS, "")
    if (!integer && fraction) integer = "0"
    if (!integer) return ""

    const sign = isNegative && NON_ZERO.test(body) ? "-" : ""
    return sign + integer + (fraction ? "." + fraction : "")
  }

  function groupInteger(integer: string) {
    // `BigInt` drops leading zeros: format with a `1` before them and leave it out, so `000000` groups as `000,000`
    const hasLeadingZero = integer.length > 1 && integer.startsWith("0")
    const parts = grouping.formatToParts(BigInt(hasLeadingZero ? "1" + integer : integer))

    const positions: number[] = []
    let value = ""
    let skipFirst = hasLeadingZero

    for (const part of parts) {
      if (part.type === "group" && !value) continue

      if (part.type !== "integer") {
        value += part.value
        continue
      }

      const shown = skipFirst ? part.value.slice(1) : part.value
      skipFirst = false

      for (let i = 0; i < shown.length; i++) positions.push(value.length + i)
      value += shown
    }

    return { value, positions }
  }

  return { clean, format, isComplete, prepare, finish }
}

/* -----------------------------------------------------------------------------
 * Reading the locale
 * -----------------------------------------------------------------------------*/

/** What the locale writes around a number, from the parts of a formatted `1` or `-1` */
function getTemplate(parts: Intl.NumberFormatPart[]): Template {
  const index = parts.findIndex((part) => part.type === "integer")
  let prefix = ""
  let suffix = ""
  let minusOffset = 0

  for (const part of parts.slice(0, index)) {
    if (part.type === "minusSign") minusOffset = prefix.length
    prefix += part.value
  }

  for (const part of parts.slice(index + 1)) {
    if (part.type === "minusSign") minusOffset = prefix.length + suffix.length
    suffix += part.value
  }

  return { prefix, suffix, minusOffset }
}

/** The character that marks a negative when the locale writes no minus, like `(` in accounting formats */
function getNegativeMarker(parts: Intl.NumberFormatPart[], positive: Template) {
  if (parts.some((part) => part.type === "minusSign")) return

  const index = parts.findIndex((part) => part.type === "integer")
  const prefix = parts
    .slice(0, index)
    .map((part) => part.value)
    .join("")

  return Array.from(prefix).find((char) => !positive.prefix.includes(char))
}

/** The minus as the locale writes it, or `-` when it writes none */
function getMinusText(parts: Intl.NumberFormatPart[]) {
  const minus = parts.find((part) => part.type === "minusSign")
  return minus?.value ?? "-"
}

function getDigitValue(char: string) {
  const code = char.charCodeAt(0)
  for (const zero of DIGIT_ZEROS) {
    if (code >= zero && code <= zero + 9) return String(code - zero)
  }
}

/**
 * Reads another locale's decimal mark in a paste that replaces the whole value: `1,234.56` in `de-DE`.
 * With both marks, the last one is the decimal. With one, it's the decimal when it appears once, followed by no
 * more digits than the fraction allows.
 */
function toLocaleDecimal(data: string, decimal: string, maxFractionDigits: number) {
  if (maxFractionDigits === 0) return data

  // Only a mark between digits counts: `kr.` and `ج.م.` end with one
  const marks = Array.from(data.matchAll(DIGIT_MARK), (match) => match.index)
  if (!marks.length) return data

  const last = marks[marks.length - 1]
  const mark = data[last]
  const hasBoth = marks.some((index) => data[index] !== mark)

  if (!hasBoth) {
    if (mark === decimal) return data
    const fractionLength = data.slice(last + 1).match(LEADING_DIGITS)?.[0].length ?? 0
    if (marks.length > 1 || fractionLength > maxFractionDigits) return data
  }

  const integer = data.slice(0, last).replace(MARKS, "")
  return integer + decimal + data.slice(last + 1)
}

function getDecimalSymbol(locale: string, numberingSystem: string) {
  const parts = getNumberFormat(locale, { numberingSystem, minimumFractionDigits: 1 }).formatToParts(1.5)
  return parts.find((part) => part.type === "decimal")?.value ?? "."
}
