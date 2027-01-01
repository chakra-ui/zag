import { DateFormatter } from "@internationalized/date"

export type DateField = "day" | "month" | "year"

interface DateInputFormat {
  patterns: RegExp[]
  /** The order the locale writes the fields in */
  order: DateField[]
  /** The calendar the locale writes dates in */
  calendar: string
}

const sampleDate = new Date(Date.UTC(2000, 10, 23, 12))
// Keep the numeric format first when the two formats use the same separators.
const widths = ["numeric", "2-digit"] as const
const formats = new Map<string, DateInputFormat>()

const directionMarks = /[\u200e\u200f\u061c]/g
const specialCharacters = /[.*+?^${}()|[\]\\]/g
const spaces = /\s+/g

export const stripDirectionMarks = (text: string) => text.replace(directionMarks, "")

function literalPattern(literal: string) {
  if (!literal) return ""
  if (!literal.trim()) return "\\s+"
  return literal.replace(specialCharacters, "\\$&").replace(spaces, "\\s*")
}

function fieldPattern(field: DateField) {
  const digits = field === "year" ? 4 : 2
  return `(?<${field}>\\d{1,${digits}})`
}

function readFields(parts: Intl.DateTimeFormatPart[]) {
  const fields: { type: DateField; before: string }[] = []
  let literal = ""

  for (const { type, value } of parts) {
    if (type === "literal") {
      literal += stripDirectionMarks(value)
    } else if (type === "day" || type === "month" || type === "year") {
      fields.push({ type, before: literal })
      literal = ""
    }
  }

  return { fields, after: literal }
}

function createPattern({ fields, after }: ReturnType<typeof readFields>) {
  // Allow partial dates and a trailing separator while typing. Locale suffixes are optional.
  let tail = after ? `(?:${literalPattern(after)})?` : ""
  for (const { type, before } of fields.slice(1).reverse()) {
    tail = `(?:${literalPattern(before)}${fieldPattern(type)}?${tail})?`
  }

  const first = fields[0]
  return `^${literalPattern(first.before)}${fieldPattern(first.type)}?${tail}$`
}

export function getDateInputFormat(locale: string, timeZone: string): DateInputFormat {
  const key = `${locale}:${timeZone}`
  const cached = formats.get(key)
  if (cached) return cached

  const patterns = new Set<string>()
  let order: DateField[] = []
  let calendar = ""

  for (const width of widths) {
    const formatter = new DateFormatter(locale, { day: width, month: width, year: "numeric", timeZone })
    const format = readFields(formatter.formatToParts(sampleDate))
    if (format.fields.length === 3) patterns.add(createPattern(format))
    order = format.fields.map((field) => field.type)
    calendar = formatter.resolvedOptions().calendar
  }

  const format = { patterns: Array.from(patterns, (pattern) => new RegExp(pattern)), order, calendar }
  formats.set(key, format)
  return format
}
