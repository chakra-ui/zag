import type { FilterWord, ResolvedFilter, ValueIndex } from "./context"
import type { FilterOperator, FilterValueOption, ParsedOperator } from "./types"

const NUMBER_RE = /^-?\d+(\.\d+)?$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const HAS_SPACE_RE = /\s/
const ESCAPE_RE = /\\(["\\])/g
const ESCAPABLE_RE = /["\\]/g

/* -----------------------------------------------------------------------------
 * Checking values
 * -----------------------------------------------------------------------------*/

/** Splits a value into the values it holds: the items of a list, the ends of a range, or itself */
export function readValues(filter: ResolvedFilter, raw: string, operator: FilterOperator | undefined) {
  if (filter.multiple) {
    return { operator: (operator ?? "=") as ParsedOperator, items: splitList(raw).map((item) => item.text) }
  }

  const range = !operator && (filter.type === "number" || filter.type === "date") ? raw.split("..") : []
  if (range.length === 2) return { operator: ".." as ParsedOperator, items: range }

  return { operator: (operator ?? "=") as ParsedOperator, items: [raw] }
}

function isValidItem(filter: ResolvedFilter, raw: string) {
  const value = unquote(raw)
  if (!value) return false

  const listed = getValueIndex(filter).listed.has(value.toLowerCase())
  if (listed || filter.validate?.(value)) return true

  switch (filter.type) {
    case "enum":
      return listed
    case "boolean":
      return value === "true" || value === "false"
    case "number":
      return NUMBER_RE.test(value)
    case "date":
      return listed || isCalendarDate(value)
    default:
      return true
  }
}

/** Whether a filter word's value is allowed. Remembered on the word's shape, which every copy of the text shares. */
export function isValidWord(part: FilterWord) {
  const { filter, value, operator } = part
  part.shape.valid ??= !!filter && readValues(filter, value, operator).items.every((item) => isValidItem(filter, item))
  return part.shape.valid
}

export function getExpectedValues(filter: ResolvedFilter) {
  if (filter.type === "boolean" && filter.options.length === 0) return ["true", "false"]
  if (filter.type === "enum") return filter.options.map((option) => option.value)
  return undefined
}

export const booleanOptions: FilterValueOption[] = [{ value: "true" }, { value: "false" }]

export const booleanIndex: ValueIndex = {
  lowerValues: ["true", "false"],
  lowerLabels: [undefined, undefined],
  listed: new Set(["true", "false"]),
}

export function getValueIndex(filter: ResolvedFilter): ValueIndex {
  if (filter.index) return filter.index
  const lowerValues = filter.options.map((option) => option.value.toLowerCase())
  filter.index = {
    lowerValues,
    lowerLabels: filter.options.map((option) => option.label?.toLowerCase()),
    listed: new Set(lowerValues),
  }
  return filter.index
}

/** `YYYY-MM-DD` that names a real day. Checked directly: `Date` rolls `2025-02-29` over and maps years below 100 */
function isCalendarDate(value: string) {
  if (!DATE_RE.test(value)) return false
  const [year, month, day] = value.split("-").map(Number)
  if (month < 1 || month > 12 || day < 1) return false
  return day <= getDaysInMonth(year, month)
}

function getDaysInMonth(year: number, month: number) {
  if (month === 2) {
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
    return leap ? 29 : 28
  }
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31
}

export function readOperator(rest: string, operatorsByLength: FilterOperator[]): FilterOperator | undefined {
  for (const operator of operatorsByLength) {
    if (rest.startsWith(operator)) return operator
  }
  return undefined
}

/* -----------------------------------------------------------------------------
 * Lists and quotes
 * -----------------------------------------------------------------------------*/

/** Splits `a,"b,c",d` on the commas outside quotes, with offsets into the text */
export function splitList(text: string) {
  const items: Array<{ text: string; start: number }> = []
  let start = 0
  let quoted = false

  for (let i = 0; i <= text.length; i++) {
    const char = text[i]
    // A trailing backslash escapes nothing: keep it, so the unfinished item is still checked
    if (quoted && char === "\\" && i + 1 < text.length) {
      i++
      continue
    }
    if (char === '"') quoted = !quoted
    if (i === text.length || (char === "," && !quoted)) {
      items.push({ text: text.slice(start, i), start })
      start = i + 1
    }
  }

  return items
}

/** The list item the caret is in, as offsets into the query */
export function findListItem(value: string, start: number, end: number, caret: number) {
  for (const item of splitList(value.slice(start, end))) {
    const itemStart = start + item.start
    const itemEnd = itemStart + item.text.length
    if (itemStart <= caret && caret <= itemEnd) return { start: itemStart, end: itemEnd }
  }
  return null
}

export function unquote(value: string) {
  if (!value.startsWith('"')) return value
  const closed = value.length > 1 && value.endsWith('"') && !isEscaped(value, value.length - 1)
  return value.slice(1, closed ? -1 : undefined).replace(ESCAPE_RE, "$1")
}

/** Whether the character at `index` follows an odd run of backslashes */
function isEscaped(value: string, index: number) {
  let count = 0
  for (let i = index - 1; i >= 0 && value[i] === "\\"; i--) count++
  return count % 2 === 1
}

/** Quotes spaces, and commas in a list, so the value reads back as one */
export function quote(value: string, list: boolean) {
  const needsQuotes = HAS_SPACE_RE.test(value) || value.includes('"') || (list && value.includes(","))
  if (!needsQuotes) return value
  return `"${value.replace(ESCAPABLE_RE, "\\$&")}"`
}
