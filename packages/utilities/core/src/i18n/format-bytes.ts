import { formatNumber, getNumberFormat } from "./format-number"

const bitPrefixes = ["", "kilo", "mega", "giga", "tera"]
const bytePrefixes = ["", "kilo", "mega", "giga", "tera", "peta"]

export interface FormatBytesOptions {
  /**
   * The number of significant digits to include in the formatted output.
   * @default 3
   */
  precision?: number | undefined
  /**
   * The unit system to use for calculations.
   * - "binary": Uses 1024 as the base (e.g., 1 KiB = 1024 bytes)
   * - "decimal": Uses 1000 as the base (e.g., 1 KB = 1000 bytes)
   * @default "decimal"
   */
  unitSystem?: "binary" | "decimal" | undefined
  /**
   * The type of unit to format the value as.
   * - "bit": Format as bits (b)
   * - "byte": Format as bytes (B)
   * @default "byte"
   */
  unit?: "bit" | "byte" | undefined
  /**
   * The display style for the unit.
   * - "long": Full unit name (e.g., "kilobytes")
   * - "short": Abbreviated unit (e.g., "KB")
   * - "narrow": Compact unit (e.g., "K")
   * @default "short"
   */
  unitDisplay?: "long" | "short" | "narrow" | undefined
}

export function formatBytes(bytes: number, locale = "en-US", options: FormatBytesOptions = {}): string {
  if (Number.isNaN(bytes)) return ""

  const { unitSystem = "decimal", precision = 3, unit = "byte", unitDisplay = "short" } = options

  const factor = unitSystem === "binary" ? 1024 : 1000
  const prefix = unit === "bit" ? bitPrefixes : bytePrefixes

  let value = Math.abs(bytes)
  let index = 0
  while (value >= factor && index < prefix.length - 1) {
    value /= factor
    index++
  }

  // Never round away whole digits (1023 KiB stays 1,023, not 1,020)
  const integerDigits = value >= 1 ? Math.floor(Math.log10(value)) + 1 : 1
  let rounded = parseFloat(value.toPrecision(Math.max(precision, integerDigits)))

  // Rounding can reach the next unit (e.g. 999.999 kB -> 1 MB)
  if (rounded >= factor && index < prefix.length - 1) {
    rounded /= factor
    index++
  }

  const signed = bytes < 0 ? -rounded : rounded
  const unitName = prefix[index] + unit

  // Short "byte" is the full word in many locales ("179 byte"); use the narrow symbol in the short layout
  if (unitName === "byte" && unitDisplay === "short") {
    return formatByteSymbol(signed, locale)
  }

  return formatNumber(signed, locale, { style: "unit", unit: unitName, unitDisplay })
}

function formatByteSymbol(value: number, locale: string) {
  const narrow = getNumberFormat(locale, { style: "unit", unit: "byte", unitDisplay: "narrow" })
  const symbol = narrow.formatToParts(value).find((part) => part.type === "unit")?.value
  const short = getNumberFormat(locale, { style: "unit", unit: "byte", unitDisplay: "short" })
  return short
    .formatToParts(value)
    .map((part) => (part.type === "unit" && symbol ? symbol : part.value))
    .join("")
}
