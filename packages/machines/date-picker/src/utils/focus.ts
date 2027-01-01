import type { Params, PropFn } from "@zag-js/core"
import { constrainValue, getTodayDate } from "@zag-js/utils/date"
import type { DatePickerSchema, DateValue } from "../date-picker.types"
import { resolveCalendar } from "./dates"
import { getTimeZone, parseText } from "./text"

export function getInitialFocusedDate(prop: PropFn<DatePickerSchema>): DateValue {
  const date = prop("focusedValue") ?? prop("defaultFocusedValue") ?? prop("value")?.[0] ?? prop("defaultValue")?.[0]
  if (date) return constrainValue(date, prop("min"), prop("max"))

  const calendar = resolveCalendar(prop("locale"), prop("createCalendar"))
  return constrainValue(getTodayDate(getTimeZone(prop), calendar), prop("min"), prop("max"))
}

/** Where the calendar opens: the selected date, a typed one that can't be selected, the app's default, or today */
export function getOpeningDate({ context, prop }: Params<DatePickerSchema>): DateValue {
  const selected = context.get("value").find(Boolean)
  if (selected) return selected

  const typed = context.get("inputErrors").find(Boolean)
  const typedDate = typed && parseText(typed.text, prop)
  if (typedDate) return typedDate

  return prop("defaultFocusedValue") ?? getTodayDate(getTimeZone(prop), context.get("focusedValue").calendar)
}
