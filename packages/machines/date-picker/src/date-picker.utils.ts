import {
  CalendarDate,
  DateFormatter,
  endOfMonth,
  getLocalTimeZone,
  isSameDay,
  isSameMonth,
  isSameYear,
  startOfMonth,
} from "@internationalized/date"
import { memo, type PropFn } from "@zag-js/core"
import type { DateMatchers, DateValue } from "@zag-js/utils/date"
import { constrainValue, getDecadeRange, getWeekOfYear, isDateEqual, matchesDate } from "@zag-js/utils/date"
import type { Required } from "@zag-js/types"
import { match } from "@zag-js/utils/functions"
import { clampValue } from "@zag-js/utils/number"
import type {
  DatePickerSchema,
  DateView,
  IntlTranslations,
  SelectionMode,
  ValueInvalidReason,
  VisibleRangeText,
} from "./date-picker.types"

export function adjustStartAndEndDate(value: Array<DateValue | null | undefined>): DateValue[] {
  const [startDate, endDate] = value
  let result: Array<DateValue | null | undefined>
  if (!startDate || !endDate) result = value
  else result = startDate.compare(endDate) <= 0 ? value : [endDate, startDate]
  return result as DateValue[]
}

// ISO weeks start on Monday, so other rows span two. The middle day is in the one that holds most of the row
export function getWeekNumber(week: DateValue[], locale: string): number {
  const day = week[3] ?? week[0]
  return day ? getWeekOfYear(day, locale) : 0
}

export function isDateWithinRange(date: DateValue, value: Array<DateValue | null | undefined>) {
  const [startDate, endDate] = value
  if (!startDate || !endDate) return false
  return startDate.compare(date) <= 0 && endDate.compare(date) >= 0
}

export function isDateArrayEqual(a: DateValue[], b: DateValue[] | undefined) {
  if (a?.length !== b?.length) return false
  const len = Math.max(a.length, b.length)
  for (let i = 0; i < len; i++) {
    if (!isDateEqual(a[i], b[i])) return false
  }
  return true
}

/** No day of the month is between `min` and `max` */
export function isMonthOutsideRange(date: DateValue, min: DateValue | undefined, max: DateValue | undefined) {
  return (min != null && endOfMonth(date).compare(min) < 0) || (max != null && startOfMonth(date).compare(max) > 0)
}

const isSameUnit = { day: isSameDay, month: isSameMonth, year: isSameYear }

interface LimitOptions {
  min: DateValue | undefined
  max: DateValue | undefined
  minView: DateView
}

/** Which limit the date is past. Month and year pickers compare whole months and years. */
export function getLimitError(date: DateValue, options: LimitOptions): ValueInvalidReason | undefined {
  const { min, max, minView } = options
  const allowedDate = constrainValue(date, min, max)
  if (isSameUnit[minView](date, allowedDate)) return
  return date.compare(allowedDate) < 0 ? "range-underflow" : "range-overflow"
}

interface AvailabilityOptions {
  unavailable: DateMatchers | undefined
  locale: string
  range: boolean
  allowUnavailableInRange: boolean | undefined
}

/** Whether the dates can be picked: none is unavailable, and a range doesn't span one unless allowed. */
export function isSelectionAvailable(values: Array<DateValue | null | undefined>, options: AvailabilityOptions) {
  const { unavailable, locale, range, allowUnavailableInRange } = options
  if (!unavailable) return true

  const dates = sortDates(values)
  if (dates.some((date) => matchesDate(date, unavailable, locale))) return false
  if (!range || allowUnavailableInRange || dates.length < 2) return true

  const [start, end] = dates
  for (let day = start.add({ days: 1 }); day.compare(end) < 0; day = day.add({ days: 1 })) {
    if (matchesDate(day, unavailable, locale)) return false
  }
  return true
}

export function sortDates(values: Array<DateValue | null | undefined>) {
  return values
    .slice()
    .filter((date): date is DateValue => date != null)
    .sort((a, b) => a.compare(b))
}

export function getInputPlaceholder(
  locale: string,
  placeholder: ReturnType<Required<IntlTranslations>["placeholder"]>,
) {
  return new DateFormatter(locale)
    .formatToParts(new Date())
    .map((item) => placeholder[item.type as keyof typeof placeholder] ?? item.value)
    .join("")
}

export const isValidDate = (value: DateValue) => {
  return !Number.isNaN(value.day) && !Number.isNaN(value.month) && !Number.isNaN(value.year)
}

export const defaultTranslations: Required<IntlTranslations> = {
  dayCell(state) {
    if (state.unavailable) return `Not available. ${state.valueText}`
    if (state.firstInRange) return `Starting range from ${state.valueText}`
    if (state.lastInRange) return `Range ending at ${state.valueText}`
    if (state.inRange) return `In range. ${state.valueText}`
    if (state.selected) return `Selected date. ${state.valueText}`
    return `Choose ${state.valueText}`
  },
  trigger(open) {
    return open ? "Close calendar" : "Open calendar"
  },
  viewTrigger(view, nextView) {
    if (!nextView) return `${view} view`
    return `Switch to ${nextView} view`
  },
  presetTrigger(value) {
    const [start = "", end = ""] = value
    return `select ${start} to ${end}`
  },
  previousTrigger(view) {
    return match(view, {
      year: "Switch to previous decade",
      month: "Switch to previous year",
      day: "Switch to previous month",
    })
  },
  nextTrigger(view) {
    return match(view, {
      year: "Switch to next decade",
      month: "Switch to next year",
      day: "Switch to next month",
    })
  },
  // TODO: Revisit this
  placeholder() {
    return { day: "dd", month: "mm", year: "yyyy" }
  },
  invalidDate({ reason, example, min, max }) {
    return match(reason, {
      "bad-input": `Enter a valid date, like ${example}`,
      "range-underflow": `Enter ${min} or a later date`,
      "range-overflow": `Enter ${max} or an earlier date`,
      unavailable: "This date isn't available",
    })
  },
  content: "calendar",
  monthSelect: "Select month",
  yearSelect: "Select year",
  clearTrigger: "Clear selected dates",
  weekColumnHeader: "Wk",
  weekNumberCell(weekNumber) {
    return `Week ${weekNumber}`
  },
}

// 0 – day, 1 – month, 2 – year;
type DateViewNumber = 0 | 1 | 2

function viewToNumber(view: DateView | undefined, fallback: DateViewNumber | undefined): DateViewNumber {
  if (!view) return fallback || 0
  return view === "day" ? 0 : view === "month" ? 1 : 2
}

function viewNumberToView(viewNumber: DateViewNumber | undefined): DateView {
  return viewNumber === 0 ? "day" : viewNumber === 1 ? "month" : "year"
}

export function clampView(
  view: DateView | undefined,
  minView: DateView | undefined,
  maxView: DateView | undefined,
): DateView {
  return viewNumberToView(
    clampValue(viewToNumber(view, 0), viewToNumber(minView, 0), viewToNumber(maxView, 2)) as DateViewNumber,
  )
}

export function isAboveMinView(view: DateView, minView: DateView) {
  return viewToNumber(view, 0) > viewToNumber(minView, 0)
}

export function isBelowMinView(view: DateView, minView: DateView) {
  return viewToNumber(view, 0) < viewToNumber(minView, 0)
}

export function getNextView(view: DateView, minView: DateView, maxView: DateView) {
  const nextViewNumber = (viewToNumber(view, 0) + 1) as DateViewNumber
  return clampView(viewNumberToView(nextViewNumber), minView, maxView)
}

export function getPreviousView(view: DateView, minView: DateView, maxView: DateView) {
  const prevViewNumber = (viewToNumber(view, 0) - 1) as DateViewNumber
  return clampView(viewNumberToView(prevViewNumber), minView, maxView)
}

const views: DateView[] = ["day", "month", "year"]
export function eachView(cb: (view: DateView) => void) {
  views.forEach((view) => cb(view))
}

interface VisibleRangeTextOptions {
  view: DateView
  startValue: DateValue
  endValue: DateValue
  locale: string
  timeZone: string
  selectionMode: SelectionMode
}

export const getVisibleRangeText = memo(
  (opts: VisibleRangeTextOptions) => [
    opts.view,
    opts.startValue.toString(),
    opts.endValue.toString(),
    opts.locale,
    opts.timeZone,
    opts.selectionMode,
  ],
  ([view], opts): VisibleRangeText => {
    const { startValue, endValue, locale, timeZone, selectionMode } = opts

    if (view === "year") {
      const years = getDecadeRange(startValue.year)
      const start = years.at(0)!.toString()
      const end = years.at(-1)!.toString()
      return { start, end, formatted: `${start} - ${end}` }
    }

    if (view === "month") {
      const formatter = new DateFormatter(locale, {
        year: "numeric",
        timeZone,
        calendar: startValue.calendar.identifier,
      })
      const start = formatter.format(startValue.toDate(timeZone))
      const end = formatter.format(endValue.toDate(timeZone))
      const formatted = selectionMode === "range" && start !== end ? `${start} - ${end}` : start
      return { start, end, formatted }
    }

    const formatter = new DateFormatter(locale, {
      month: "long",
      year: "numeric",
      timeZone,
      calendar: startValue.calendar.identifier,
    })
    const start = formatter.format(startValue.toDate(timeZone))
    const end = formatter.format(endValue.toDate(timeZone))
    const formatted = start !== end ? `${start} - ${end}` : start
    return { start, end, formatted }
  },
)

// Without an explicit zone, the browser's, which the server can't know
export function getTimeZone(prop: PropFn<DatePickerSchema>) {
  return prop("timeZone") ?? getLocalTimeZone()
}

export function getValueAsString(value: Array<DateValue | undefined>, prop: PropFn<DatePickerSchema>) {
  return value.map((date) => {
    if (date == null) return ""
    return prop("format")(date, { locale: prop("locale"), timeZone: getTimeZone(prop) })
  })
}

/** Tells the user how to fix a typed date that can't be selected */
export function getInvalidMessage(prop: PropFn<DatePickerSchema>, reason: ValueInvalidReason) {
  const invalidDate = prop("translations")?.invalidDate ?? defaultTranslations.invalidDate
  const exampleDate = new CalendarDate(new Date().getFullYear(), 12, 31)
  const [example, min, max] = getValueAsString([exampleDate, prop("min"), prop("max")], prop)
  return invalidDate({ reason, example, min, max })
}
