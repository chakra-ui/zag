import { isSameDay, isSameMonth, isSameYear } from "@internationalized/date"
import type { Params, PropFn } from "@zag-js/core"
import { constrainValue, matchesDate, type DateMatchers } from "@zag-js/utils/date"
import type { DatePickerSchema, DateValue, DateView, ValueInvalidReason } from "../date-picker.types"
import { adjustStartAndEndDate, preserveTime, sortDates } from "./dates"
import { parseText } from "./text"
import { eachView, isBelowMinView } from "./view"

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

export function isAvailable(values: Array<DateValue | null | undefined>, prop: PropFn<DatePickerSchema>) {
  // A month or year picker stores the 1st, which says nothing about the days
  if (prop("minView") !== "day") return true
  return isSelectionAvailable(values, {
    unavailable: prop("unavailable"),
    locale: prop("locale"),
    range: prop("selectionMode") === "range",
    allowUnavailableInRange: prop("allowUnavailableInRange"),
  })
}

export const normalizeValue = (ctx: Params<DatePickerSchema>, value: number | DateValue) => {
  const { context, prop } = ctx
  const view = context.get("view")
  let dateValue = typeof value === "number" ? context.get("focusedValue").set({ [view]: value }) : value
  eachView((view) => {
    // normalize month and day
    if (isBelowMinView(view, prop("minView"))) {
      dateValue = dateValue.set({ [view]: view === "day" ? 1 : 0 })
    }
  })

  // The 1st can be before `min`, in the month that holds it
  return constrainValue(dateValue, prop("min"), prop("max"))
}

export function parseInputText({ event, prop }: Params<DatePickerSchema>): DateValue | undefined {
  if (event.index == null) return
  return parseText(event.value, prop)
}

type TypedValue = { value: DateValue[]; reason?: undefined } | { reason: ValueInvalidReason }

/** The value with the typed date in it, or why the date can't be selected */
export function readTypedValue(params: Params<DatePickerSchema>): TypedValue {
  const { context, event, prop } = params
  const parsedDate = parseInputText(params)
  if (!parsedDate) return { reason: "bad-input" }

  const reason = getLimitError(parsedDate, { min: prop("min"), max: prop("max"), minView: prop("minView") })
  if (reason) return { reason }

  const values = Array.from(context.get("value"))
  values[event.index] = preserveTime(values[event.index], normalizeValue(params, parsedDate))
  const value = adjustStartAndEndDate(values)
  return isAvailable(value, prop) ? { value } : { reason: "unavailable" }
}
