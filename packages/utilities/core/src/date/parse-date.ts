import { CalendarDate, fromDate, toCalendar, toCalendarDate, type Calendar } from "@internationalized/date"
import { getDateInputFormat, stripDirectionMarks, type DateField } from "./date-input-format"
import { findMonth, hasLetter } from "./date-words"
import { normalizeYear } from "./date-year"
import { toAsciiDigits } from "./locale"
import type { DateValue } from "./types"

type DateFields = Partial<Record<DateField, string | number>>

interface CreateDateOptions {
  fields: DateFields
  /** The calendar the year is written in */
  calendarId: string
  calendar?: Calendar | undefined
  /** What the era written next to the year adds to it */
  eraOffset?: number | undefined
}

const isoPattern = /^(\d{4})(?:-(\d\d)(?:-(\d\d)(?:[T ]\d\d:\d\d[\d:.]*(Z|[+-]\d\d:\d\d)?)?)?)?$/i
const numbersPattern = /^(\d{1,4})[\s./\-年년]+(\d{1,2})[\s./\-月월]+(\d{1,4})[\s.日일]*$/
const eightDigits = /^\d{8}$/
const timeSuffix = /[\s,]+\d{1,2}:\d\d.*$/
const shortNumber = /^\d{1,4}$/
const gregorianMonths = /^(gregory|iso8601|buddhist|roc|japanese)$/
const eraPattern = /^(?:令和|平成|昭和|大正|明治|民[國国])|(?:be|พ\.ศ\.)$/i
const japaneseEraPattern = /^[rhstm](?=\d)/i

// What to add to a year of the era to get the Gregorian one
const eraOffsets: Record<string, number> = {
  令和: 2018,
  r: 2018,
  平成: 1988,
  h: 1988,
  昭和: 1925,
  s: 1925,
  大正: 1911,
  t: 1911,
  明治: 1867,
  m: 1867,
  民國: 1911,
  民国: 1911,
  be: -543,
  "พ.ศ.": -543,
}

const yearFirst: DateField[] = ["year", "month", "day"]

function toGregorianYear(year: string, calendarId: string) {
  const fullYear = year.length === 4
  // 2024 is a Gregorian year typed in a Thai input: as a Buddhist one it would be 1481
  if (calendarId === "buddhist") return !fullYear ? 0 : +year < 2300 ? +year : +year - 543
  if (fullYear) return +year
  // Short years count from the era, like 113 in Taiwan. Japan's need the era's name.
  if (calendarId === "roc") return +year + 1911
  if (calendarId === "japanese") return 0

  const normalizedYear = normalizeYear(year)
  return normalizedYear?.length === 4 ? +normalizedYear : 0
}

function createDate(options: CreateDateOptions): DateValue | undefined {
  const { fields, calendarId, calendar, eraOffset } = options
  const { year, month, day } = fields
  if (!year && !month && !day) return

  // The numbers are in the calendar's own months, like Persian
  const ownCalendar = eraOffset == null && !gregorianMonths.test(calendarId)
  if (ownCalendar && !calendar) return

  const now = new Date()
  let today = new CalendarDate(now.getFullYear(), now.getMonth() + 1, now.getDate())
  if (ownCalendar) today = toCalendar(today, calendar!)

  let fullYear = today.year
  if (year) {
    if (eraOffset != null) fullYear = +year + eraOffset
    else fullYear = ownCalendar ? +year : toGregorianYear(`${year}`, calendarId)
  }

  const fullMonth = +(month || today.month)
  const start = new CalendarDate(today.calendar, fullYear, fullMonth, 1)
  // The constructor moves numbers that don't exist into range
  if (fullYear < 1 || start.month !== fullMonth) return

  // A typed day must exist in the month. Today's day, filled in, moves back to the last one.
  const date = start.set({ day: +(day || today.day) })
  if (day && date.day !== +day) return
  return calendar ? toCalendar(date, calendar) : date
}

const toFields = (order: DateField[], values: string[]): DateFields => ({
  [order[0]]: values[0],
  [order[1]]: values[1],
  [order[2]]: values[2],
})

/** The locale's order with any separator, or eight digits without one */
function readNumbers(text: string, order: DateField[]): DateFields | undefined {
  if (eightDigits.test(text)) {
    let start = 0
    return toFields(
      order,
      order.map((field) => text.slice(start, (start += field === "year" ? 4 : 2))),
    )
  }

  const values = numbersPattern.exec(text)?.slice(1)
  if (!values) return
  // A four-digit year at the start can only be year, month, day
  const fields = toFields(values[0].length === 4 ? yearFirst : order, values)
  if (+fields.day! < 100 && +fields.month! < 100) return fields
}

function readMonthName(text: string, locale: string, order: DateField[]): DateFields | undefined {
  const found = findMonth(text, locale)
  if (!found) return

  const { month, rest } = found
  const [first, second] = rest
  if (!first || rest.length > 2 || !rest.every((word) => shortNumber.test(word))) return

  if (!second) return first.length > 2 ? { year: first, month, day: 1 } : { month, day: first }
  const startsWithYear = first.length > 2 || (second.length < 3 && order[0] === "year")
  return startsWithYear ? { year: first, month, day: second } : { year: second, month, day: first }
}

export interface ParseDatePartsOptions {
  text: string
  locale: string
  timeZone: string
}

/** The numbers of a full date written the locale's way, such as `12/25/2024`. Partial dates give nothing */
export function parseDateParts(options: ParseDatePartsOptions) {
  const { text, locale, timeZone } = options
  const digits = toAsciiDigits(stripDirectionMarks(text), locale).trim()
  for (const pattern of getDateInputFormat(locale, timeZone).patterns) {
    const { year, month, day } = pattern.exec(digits)?.groups ?? {}
    if (year?.length === 4 && month && day) return { year: +year, month: +month, day: +day }
  }
}

/**
 * Reads the locale's own format, ISO dates, the locale's order with other separators, and month names.
 * Pass the `calendar` the locale's dates are shown in when it isn't Gregorian.
 */
export function parseDateString(
  date: string,
  locale: string,
  timeZone: string,
  calendar?: Calendar,
): DateValue | undefined {
  let text = toAsciiDigits(stripDirectionMarks(date), locale).trim()
  if (text.includes(":") && !isoPattern.test(text)) text = text.replace(timeSuffix, "")

  const format = getDateInputFormat(locale, timeZone)
  const calendarId = calendar?.identifier ?? format.calendar

  for (const pattern of format.patterns) {
    const fields = pattern.exec(text)?.groups
    if (fields) return createDate({ fields, calendarId, calendar })
  }

  const isoDate = isoPattern.exec(text)
  if (isoDate) {
    const [, year, month = 1, day = 1, offset] = isoDate
    const fields = { year, month, day }
    const date = createDate({ fields, calendarId: "iso8601", calendar })
    if (!date || !offset) return date

    const instant = new Date(text)
    if (Number.isNaN(instant.getTime())) return
    const zonedDate = toCalendarDate(fromDate(instant, timeZone))
    return calendar ? toCalendar(zonedDate, calendar) : zonedDate
  }

  let { order } = format
  let eraOffset: number | undefined

  // Like "令和6年1月15日" or "15/1/2567 BE"
  const era = eraPattern.exec(text) ?? (locale.startsWith("ja") ? japaneseEraPattern.exec(text) : null)
  if (era) {
    eraOffset = eraOffsets[era[0].toLowerCase()]
    text = text.replace(era[0], "").trim()
    if (era.index === 0) order = yearFirst
  }

  const numbers = readNumbers(text, order)
  if (numbers) return createDate({ fields: numbers, calendarId, calendar, eraOffset })
  if (!hasLetter(text)) return

  const named = readMonthName(text, locale, order)
  if (!named) return
  // Month names are Gregorian, even where the numbers aren't
  const nameCalendarId = gregorianMonths.test(calendarId) ? calendarId : "gregory"
  return createDate({ fields: named, calendarId: nameCalendarId, calendar, eraOffset })
}
