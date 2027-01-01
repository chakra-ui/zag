import { CalendarDate, DateFormatter, getLocalTimeZone } from "@internationalized/date"
import { memo, type PropFn } from "@zag-js/core"
import type { Required } from "@zag-js/types"
import { getDecadeRange } from "@zag-js/utils/date"
import { match } from "@zag-js/utils/functions"
import type {
  DatePickerSchema,
  DateValue,
  DateView,
  IntlTranslations,
  SelectionMode,
  ValueInvalidReason,
  VisibleRangeText,
} from "../date-picker.types"
import { isValidDate } from "./dates"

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

export function parseText(text: string, prop: PropFn<DatePickerSchema>): DateValue | undefined {
  const date = prop("parse")(text, { locale: prop("locale"), timeZone: getTimeZone(prop) })
  return date && isValidDate(date) ? date : undefined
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

export function getInputPlaceholder(
  locale: string,
  placeholder: ReturnType<Required<IntlTranslations>["placeholder"]>,
) {
  return new DateFormatter(locale)
    .formatToParts(new Date())
    .map((item) => placeholder[item.type as keyof typeof placeholder] ?? item.value)
    .join("")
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

/** Tells the user how to fix a typed date that can't be selected */
export function getInvalidMessage(prop: PropFn<DatePickerSchema>, reason: ValueInvalidReason) {
  const invalidDate = prop("translations")?.invalidDate ?? defaultTranslations.invalidDate
  const exampleDate = new CalendarDate(new Date().getFullYear(), 12, 31)
  const [example, min, max] = getValueAsString([exampleDate, prop("min"), prop("max")], prop)
  return invalidDate({ reason, example, min, max })
}
