import {
  DateFormatter,
  isEqualDay,
  isEqualMonth,
  isEqualYear,
  isSameDay,
  isWeekend,
  toCalendarDateTime,
  type DateValue,
} from "@internationalized/date"
import {
  constrainValue,
  getDateRangePreset,
  getDayFormatter,
  getDaysInWeek,
  getDecadeRange,
  getMonthDays,
  getMonthFormatter,
  getMonthNames,
  getTodayDate,
  getWeekDays,
  getDefaultYearRange,
  getYearsRange,
  isDateOutsideRange,
  isDateUnavailable,
  matchesDate,
} from "@zag-js/utils/date"
import { getDismissableLayerAttrs, getDismissableLayerStyle } from "@zag-js/dom-query/dismissable"
import { isInternalChangeEvent } from "@zag-js/dom-query/form"
import { ariaAttr, dataAttr, getEventKey, getNativeEvent, isComposingEvent } from "@zag-js/dom-query"
import { getPlacementDetails, getPlacementStyles } from "@zag-js/popper"
import type { EventKeyMap, NormalizeProps, PropTypes } from "@zag-js/types"
import { chunk } from "@zag-js/utils/array"
import { mergeWithDefault } from "@zag-js/utils/object"
import { isValueWithinRange } from "@zag-js/utils/number"
import { parts } from "./date-picker.anatomy"
import * as dom from "./date-picker.dom"
import type {
  ContentState,
  DatePickerApi,
  DatePickerService,
  DayTableCellProps,
  DayTableCellState,
  InputProps,
  InputState,
  RootState,
  TableCellProps,
  TableCellState,
  TableProps,
  TriggerState,
  WeekNumberCellProps,
} from "./date-picker.types"
import {
  adjustStartAndEndDate,
  defaultTranslations,
  getInputPlaceholder,
  getInvalidMessage,
  getLimitError,
  getNextView,
  getWeekNumber,
  getTimeZone,
  isDateWithinRange,
  isMonthOutsideRange,
  isSelectionAvailable,
} from "./date-picker.utils"

const getMonthEnd = (start: DateValue) => start.add({ months: 1 }).subtract({ days: 1 })

export function connect<T extends PropTypes>(
  service: DatePickerService,
  normalize: NormalizeProps<T>,
): DatePickerApi<T> {
  const { state, context, prop, send, computed, scope } = service
  const layer = context.get("layer")

  const startValue = context.get("startValue")
  const endValue = computed("endValue")
  const selectedValue = context.get("value")
  const focusedValue = context.get("focusedValue")

  const hoveredValue = context.get("hoveredValue")
  const hoveredRangeValue = hoveredValue ? adjustStartAndEndDate([selectedValue[0], hoveredValue]) : []

  const disabled = Boolean(prop("disabled")) || context.get("fieldsetDisabled")
  const readOnly = Boolean(prop("readOnly"))
  const interactive = computed("isInteractive")

  const empty = selectedValue.length === 0

  const min = prop("min")
  const max = prop("max")
  const locale = prop("locale")
  const timeZone = getTimeZone(prop)
  const startOfWeek = prop("startOfWeek")

  const focused = state.matches("focused")
  const open = state.matches("open")

  const isRangePicker = prop("selectionMode") === "range"
  const isMultiPicker = prop("selectionMode") === "multiple"
  const unavailable = prop("unavailable")
  const maxSelectedDates = prop("maxSelectedDates")

  function isAvailable(values: Array<DateValue | null | undefined>) {
    // A month or year picker stores the 1st, which says nothing about the days
    if (prop("minView") !== "day") return true
    return isSelectionAvailable(values, {
      unavailable,
      locale,
      range: isRangePicker,
      allowUnavailableInRange: prop("allowUnavailableInRange"),
    })
  }

  function isPastLimit(date: DateValue | null | undefined) {
    return date != null && getLimitError(date, { min, max, minView: prop("minView") }) != null
  }

  // A value from props can still hold a date the rules refuse
  const inputErrors = context.get("inputErrors")
  const valueAvailable = isAvailable(selectedValue)
  const valueInvalid = prop("invalid") ?? (!valueAvailable || selectedValue.some(isPastLimit))
  const invalid = valueInvalid || inputErrors.some(Boolean)
  const rangeStart = isRangePicker && context.get("activeIndex") === 1 ? selectedValue[0] : undefined
  const isMaxSelected = isMultiPicker && maxSelectedDates != null && selectedValue.length >= maxSelectedDates

  const currentPlacement = context.get("currentPlacement")
  const { side: currentPlacementSide, align: currentPlacementAlign } = getPlacementDetails(currentPlacement)
  const popperStyles = getPlacementStyles({
    ...prop("positioning"),
    placement: currentPlacement,
  })

  const translations = mergeWithDefault(defaultTranslations, prop("translations"))

  function getFormatHint() {
    return prop("placeholder") || getInputPlaceholder(locale, translations.placeholder(locale))
  }

  // Every cell needs these, so they're worked out once per render
  const dayFormatter = getDayFormatter(locale, timeZone, focusedValue)
  const monthFormatter = getMonthFormatter(locale, timeZone, focusedValue)
  const firstMonthEnd = getMonthEnd(startValue)
  const allowOutsideDaySelection = prop("allowOutsideDaySelection")

  function getMonthWeeks(from = startValue) {
    const numOfWeeks = prop("fixedWeeks") ? 6 : undefined
    return getMonthDays(from, locale, numOfWeeks, startOfWeek)
  }

  function getMonths(props: { format?: "short" | "long" | undefined } = {}) {
    const { format } = props
    return getMonthNames(locale, format, focusedValue).map((label, index) => {
      const value = index + 1
      const dateValue = focusedValue.set({ month: value })
      const disabled = isMonthOutsideRange(dateValue, min, max)
      return { label, value, disabled }
    })
  }

  function getYears() {
    const defaultRange = getDefaultYearRange(focusedValue, min, max)
    const range = getYearsRange(defaultRange)
    return range.map((year) => ({
      label: year.toString(),
      value: year,
      disabled: !isValueWithinRange(year, min?.year, max?.year),
    }))
  }

  function isUnavailable(date: DateValue) {
    return isDateUnavailable(date, unavailable, locale, min, max)
  }

  function getToday() {
    return getTodayDate(timeZone, focusedValue.calendar)
  }

  function focusMonth(month: number) {
    const date = startValue ?? getToday()
    send({ type: "FOCUS.SET", value: date.set({ month }) })
  }

  function focusYear(year: number) {
    const date = startValue ?? getToday()
    send({ type: "FOCUS.SET", value: date.set({ year }) })
  }

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getYearTableCellState(props: TableCellProps): TableCellState {
    const { value, disabled } = props
    const dateValue = focusedValue.set({ year: value })

    const decadeYears = getDecadeRange(startValue.year)
    const isOutsideVisibleRange = !decadeYears.includes(value)
    const isWithinMinMax = isValueWithinRange(value, min?.year, max?.year)

    const isInSelectedRange = isRangePicker && isDateWithinRange(dateValue, selectedValue)
    const isFirstInSelectedRange = isRangePicker && selectedValue[0] && isEqualYear(dateValue, selectedValue[0])
    const isLastInSelectedRange = isRangePicker && selectedValue[1] && isEqualYear(dateValue, selectedValue[1])

    const hasHoveredRange = isRangePicker && hoveredRangeValue.length > 0
    const isInHoveredRange = hasHoveredRange && isDateWithinRange(dateValue, hoveredRangeValue)
    const isFirstInHoveredRange =
      hasHoveredRange && hoveredRangeValue[0] && isEqualYear(dateValue, hoveredRangeValue[0])
    const isLastInHoveredRange = hasHoveredRange && hoveredRangeValue[1] && isEqualYear(dateValue, hoveredRangeValue[1])

    const cellState = {
      focused: focusedValue.year === props.value,
      selectable: isWithinMinMax,
      outsideRange: isOutsideVisibleRange,
      selected: !!selectedValue.find((date) => date && date.year === value),
      valueText: value.toString(),
      inRange: isInSelectedRange || isInHoveredRange,
      firstInRange: !!isFirstInSelectedRange,
      lastInRange: !!isLastInSelectedRange,
      inHoveredRange: !!isInHoveredRange,
      firstInHoveredRange: !!isFirstInHoveredRange,
      lastInHoveredRange: !!isLastInHoveredRange,
      value: dateValue,
      get disabled() {
        return disabled || !cellState.selectable
      },
    }
    return cellState
  }

  function getMonthTableCellState(props: TableCellProps): TableCellState {
    const { value, disabled } = props
    const dateValue = focusedValue.set({ month: value })

    const isInSelectedRange = isRangePicker && isDateWithinRange(dateValue, selectedValue)
    const isFirstInSelectedRange = isRangePicker && selectedValue[0] && isEqualMonth(dateValue, selectedValue[0])
    const isLastInSelectedRange = isRangePicker && selectedValue[1] && isEqualMonth(dateValue, selectedValue[1])

    const hasHoveredRange = isRangePicker && hoveredRangeValue.length > 0
    const isInHoveredRange = hasHoveredRange && isDateWithinRange(dateValue, hoveredRangeValue)
    const isFirstInHoveredRange =
      hasHoveredRange && hoveredRangeValue[0] && isEqualMonth(dateValue, hoveredRangeValue[0])
    const isLastInHoveredRange =
      hasHoveredRange && hoveredRangeValue[1] && isEqualMonth(dateValue, hoveredRangeValue[1])

    const cellState = {
      focused: focusedValue.month === props.value,
      selectable: !isMonthOutsideRange(dateValue, min, max),
      selected: !!selectedValue.find((date) => date && date.month === value && date.year === focusedValue.year),
      valueText: monthFormatter.format(dateValue.toDate(timeZone)),
      inRange: isInSelectedRange || isInHoveredRange,
      firstInRange: !!isFirstInSelectedRange,
      lastInRange: !!isLastInSelectedRange,
      inHoveredRange: !!isInHoveredRange,
      firstInHoveredRange: !!isFirstInHoveredRange,
      lastInHoveredRange: !!isLastInHoveredRange,
      outsideRange: false,
      value: dateValue,
      get disabled() {
        return disabled || !cellState.selectable
      },
    }
    return cellState
  }

  // A day cell and its trigger both read its state, so compute each day once per render
  const dayCellStates = new Map<string, DayTableCellState>()
  const todayValue = context.get("today")

  function getDayTableCellState(props: DayTableCellProps): DayTableCellState {
    const { value, disabled } = props
    const start = props.visibleRange?.start ?? startValue

    const key = `${value.calendar.identifier}|${value}|${start}|${!!disabled}`
    const cached = dayCellStates.get(key)
    if (cached) return cached

    const end = start === startValue ? firstMonthEnd : getMonthEnd(start)
    const isOutsideRange = isDateOutsideRange(value, start, end)
    const isOutsideLimits = isDateOutsideRange(value, min, max)

    // Calculate range states
    const isInSelectedRange = isRangePicker && isDateWithinRange(value, selectedValue)
    const isFirstInSelectedRange = isRangePicker && selectedValue[0] && isSameDay(value, selectedValue[0])
    const isLastInSelectedRange = isRangePicker && selectedValue[1] && isSameDay(value, selectedValue[1])

    // Calculate hover range states
    const hasHoveredRange = isRangePicker && hoveredRangeValue.length > 0
    const isInHoveredRange = hasHoveredRange && isDateWithinRange(value, hoveredRangeValue)
    const isFirstInHoveredRange = hasHoveredRange && hoveredRangeValue[0] && isSameDay(value, hoveredRangeValue[0])
    const isLastInHoveredRange = hasHoveredRange && hoveredRangeValue[1] && isSameDay(value, hoveredRangeValue[1])

    // Check if max number of dates has been reached (for multiple selection mode)
    const isSelected = selectedValue.some((date) => date != null && isSameDay(value, date))

    const cellState = {
      invalid: isOutsideLimits,
      disabled:
        disabled ||
        (!allowOutsideDaySelection && isOutsideRange) ||
        isOutsideLimits ||
        // Disable unselected dates when max is reached in multiple selection mode
        (isMaxSelected && !isSelected),
      selected: isSelected,
      unavailable: matchesDate(value, unavailable, locale) && !disabled,
      outsideRange: isOutsideRange,
      today: todayValue != null && isSameDay(value, todayValue),
      weekend: isWeekend(value, locale),
      value,
      valueText: dayFormatter.format(value.toDate(timeZone)),
      get focused() {
        return (
          focusedValue != null &&
          isSameDay(value, focusedValue) &&
          (!cellState.outsideRange || allowOutsideDaySelection)
        )
      },
      get selectable() {
        if (cellState.disabled || cellState.unavailable) return false
        // While the end is picked, a day past an unavailable one can't end the range
        return !rangeStart || isAvailable([rangeStart, value])
      },

      // Range states
      inRange: isInSelectedRange || isInHoveredRange,
      firstInRange: isFirstInSelectedRange,
      lastInRange: isLastInSelectedRange,

      // Preview range states
      inHoveredRange: isInHoveredRange,
      firstInHoveredRange: isFirstInHoveredRange,
      lastInHoveredRange: isLastInHoveredRange,
    }

    dayCellStates.set(key, cellState)
    return cellState
  }

  function getTableId(props: TableProps) {
    const { view = "day", id } = props
    return [view, id].filter(Boolean).join(" ")
  }

  function getRootState(): RootState {
    return { open, disabled, readOnly, invalid, empty }
  }

  function getTriggerState(): TriggerState {
    return { ...getRootState(), placement: currentPlacement, side: currentPlacementSide, align: currentPlacementAlign }
  }

  function getContentState(): ContentState {
    return {
      open,
      nested: !!layer?.nested,
      hasNested: !!layer?.hasNested,
      inline: !!prop("inline"),
      placement: currentPlacement,
      side: currentPlacementSide,
      align: currentPlacementAlign,
    }
  }

  // The range on screen: the preview while one is shown, otherwise the picked range
  function getRangeAttrs(cellState: TableCellState) {
    const previewing = hoveredRangeValue.length > 0
    return {
      "data-in-range": dataAttr(previewing ? cellState.inHoveredRange : cellState.inRange),
      "data-range-start": dataAttr(previewing ? cellState.firstInHoveredRange : cellState.firstInRange),
      "data-range-end": dataAttr(previewing ? cellState.lastInHoveredRange : cellState.lastInRange),
      "data-in-hover-range": dataAttr(cellState.inHoveredRange),
    }
  }

  function getInputState(props: InputProps = {}): InputState {
    const { index = 0 } = props
    const refused = prop("invalid") ?? (!valueAvailable || isPastLimit(selectedValue[index]))
    return {
      ...getRootState(),
      invalid: refused || inputErrors[index] != null,
      placeholderShown: selectedValue[index] == null,
    }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    focused,
    open,
    disabled,
    invalid,
    readOnly,
    inline: !!prop("inline"),
    numOfMonths: prop("numOfMonths"),
    showWeekNumbers: !!prop("showWeekNumbers"),
    selectionMode: prop("selectionMode"),
    maxSelectedDates,
    isMaxSelected,
    view: context.get("view"),
    getRangePresetValue(preset) {
      return getDateRangePreset(preset, locale, timeZone, startOfWeek)
    },
    getWeekNumber(week: DateValue[]) {
      return getWeekNumber(week, locale)
    },
    getDaysInWeek(week, from = startValue) {
      return getDaysInWeek(week, from, locale, startOfWeek)
    },
    getOffset(duration) {
      const from = startValue.add(duration)
      const end = endValue.add(duration)
      return {
        visibleRange: { start: from, end },
        weeks: getMonthWeeks(from),
        visibleRangeText: {
          start: monthFormatter.format(from.toDate(timeZone)),
          end: monthFormatter.format(end.toDate(timeZone)),
        },
      }
    },
    getMonthWeeks,
    isUnavailable,
    weeks: getMonthWeeks(),
    weekDays: getWeekDays(startValue, startOfWeek, timeZone, locale),
    visibleRangeText: computed("visibleRangeText"),
    value: selectedValue,
    valueAsDate: selectedValue.filter((date) => date != null).map((date) => date.toDate(timeZone)),
    valueAsString: computed("valueAsString"),
    getFormatHint,
    getInputError(props = {}) {
      const error = inputErrors[props.index ?? 0]
      return error && getInvalidMessage(prop, error.reason)
    },
    focusedValue,
    focusedValueAsDate: focusedValue?.toDate(timeZone),
    focusedValueAsString: prop("format")(focusedValue, { locale, timeZone }),
    visibleRange: computed("visibleRange"),
    selectToday() {
      const value = constrainValue(getToday(), min, max)
      send({ type: "VALUE.SET", value: [value], src: "script" })
    },
    setValue(values) {
      const computedValue = values.map((date) => constrainValue(date, min, max))
      send({ type: "VALUE.SET", value: computedValue, src: "script" })
    },
    setTime(time, index = 0) {
      const values = Array.from(selectedValue)
      let dateValue = values[index]
      if (!dateValue) return

      // Convert CalendarDate to CalendarDateTime/ZonedDateTime if needed
      if (!("hour" in dateValue)) {
        // Use the machine's timeZone prop if we need to create a ZonedDateTime
        // For now, default to CalendarDateTime (no timezone)
        dateValue = toCalendarDateTime(dateValue)
      }

      // Set time components
      dateValue = dateValue.set({
        hour: time.hour ?? ("hour" in dateValue ? dateValue.hour : 0),
        minute: time.minute ?? ("minute" in dateValue ? dateValue.minute : 0),
        second: time.second ?? ("second" in dateValue ? dateValue.second : 0),
        millisecond: time.millisecond ?? ("millisecond" in dateValue ? dateValue.millisecond : 0),
      })

      values[index] = constrainValue(dateValue, min, max)
      send({ type: "VALUE.SET", value: values, src: "script" })
    },
    clearValue(options = {}) {
      const { focus = true } = options
      send({ type: "VALUE.CLEAR", focus, src: "script" })
    },
    setFocusedValue(value) {
      send({ type: "FOCUS.SET", value })
    },
    setOpen(nextOpen, reason = "script") {
      if (prop("inline")) return
      send({ type: nextOpen ? "OPEN" : "CLOSE", src: reason, replaces: "open" })
    },
    focusMonth,
    focusYear,
    getYears,
    getMonths,
    getYearsGrid(props = {}) {
      const { columns = 1 } = props
      const years = getDecadeRange(startValue.year).map((year) => ({
        label: year.toString(),
        value: year,
        disabled: !isValueWithinRange(year, min?.year, max?.year),
      }))
      return chunk(years, columns)
    },
    getDecade() {
      const years = getDecadeRange(startValue.year)
      return { start: years.at(0), end: years.at(-1) }
    },
    getMonthsGrid(props = {}) {
      const { columns = 1, format } = props
      return chunk(getMonths({ format }), columns)
    },
    format(value, opts = { month: "long", year: "numeric" }) {
      return new DateFormatter(locale, {
        timeZone,
        ...opts,
        calendar: value.calendar.identifier,
      }).format(value.toDate(timeZone))
    },
    setView(view) {
      send({ type: "VIEW.SET", view })
    },
    goToNext() {
      send({ type: "GOTO.NEXT", view: context.get("view") })
    },
    goToPrevious() {
      send({ type: "GOTO.PREV", view: context.get("view") })
    },

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        "data-state": rootState.open ? "open" : "closed",
        "data-disabled": dataAttr(rootState.disabled),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-invalid": dataAttr(rootState.invalid),
        "data-empty": dataAttr(rootState.empty),
      })
    },

    getLabelProps(props = {}) {
      const { index = 0 } = props
      const rootState = getRootState()
      return normalize.label({
        ...parts.label.attrs(scope.id),
        id: dom.getLabelId(scope, index),
        dir: prop("dir"),
        htmlFor: dom.getInputId(scope, index),
        "data-state": rootState.open ? "open" : "closed",
        "data-index": index,
        "data-disabled": dataAttr(rootState.disabled),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-invalid": dataAttr(rootState.invalid),
      })
    },

    getControlProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.control.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(rootState.disabled),
        "data-placeholder-shown": dataAttr(rootState.empty),
        "data-invalid": dataAttr(rootState.invalid),
      })
    },

    getRangeTextProps() {
      return normalize.element({
        ...parts.rangeText.attrs(scope.id),
        dir: prop("dir"),
      })
    },

    getContentState,
    getContentProps() {
      const contentState = getContentState()
      return normalize.element({
        ...parts.content.attrs(scope.id),
        hidden: !contentState.open,
        dir: prop("dir"),
        "data-state": contentState.open ? "open" : "closed",
        "data-placement": contentState.placement,
        "data-side": contentState.side,
        "data-align": contentState.align,
        "data-inline": dataAttr(contentState.inline),
        id: dom.getContentId(scope),
        tabIndex: -1,
        role: "application",
        "aria-label": translations.content,
        ...getDismissableLayerAttrs(layer),
        style: getDismissableLayerStyle(layer, { pointerEvents: true }),
      })
    },

    getTableProps(props = {}) {
      const { view = "day", columns = view === "day" ? 7 : 4 } = props
      const uid = getTableId(props)
      return normalize.element({
        ...parts.table.attrs(scope.id),
        role: "grid",
        "data-columns": columns,
        "aria-label": computed("visibleRangeText").formatted,
        id: dom.getTableId(scope, uid),
        "aria-readonly": ariaAttr(readOnly),
        "aria-disabled": ariaAttr(disabled),
        "aria-multiselectable": ariaAttr(prop("selectionMode") !== "single"),
        "data-view": view,
        dir: prop("dir"),
        tabIndex: -1,
        onKeyDown(event) {
          if (event.defaultPrevented) return
          // readOnly still allows roving-focus navigation
          if (disabled) return

          const keyMap: EventKeyMap = {
            Enter() {
              if (!interactive) return
              // Same rule as a click: unavailable days and days that can't end the range
              if (view === "day" && !getDayTableCellState({ value: focusedValue }).selectable) return
              if (view === "month") {
                const cellState = getMonthTableCellState({ value: focusedValue.month })
                if (!cellState.selectable) return
              }
              if (view === "year") {
                const cellState = getYearTableCellState({ value: focusedValue.year })
                if (!cellState.selectable) return
              }
              send({ type: "TABLE.ENTER", view, columns, focus: true, src: "item-select" })
            },
            Space(event) {
              keyMap.Enter?.(event)
            },
            ArrowLeft() {
              send({ type: "TABLE.ARROW_LEFT", view, columns, focus: true })
            },
            ArrowRight() {
              send({ type: "TABLE.ARROW_RIGHT", view, columns, focus: true })
            },
            ArrowUp() {
              send({ type: "TABLE.ARROW_UP", view, columns, focus: true })
            },
            ArrowDown() {
              send({ type: "TABLE.ARROW_DOWN", view, columns, focus: true })
            },
            PageUp(event) {
              send({ type: "TABLE.PAGE_UP", larger: event.shiftKey, view, columns, focus: true })
            },
            PageDown(event) {
              send({ type: "TABLE.PAGE_DOWN", larger: event.shiftKey, view, columns, focus: true })
            },
            Home() {
              send({ type: "TABLE.HOME", view, columns, focus: true })
            },
            End() {
              send({ type: "TABLE.END", view, columns, focus: true })
            },
          }

          const exec =
            keyMap[
              getEventKey(event, {
                dir: prop("dir"),
              })
            ]

          if (exec) {
            exec(event)
            event.preventDefault()
            event.stopPropagation()
          }
        },
        onPointerLeave() {
          send({ type: "TABLE.POINTER_LEAVE" })
        },
        onPointerDown() {
          send({ type: "TABLE.POINTER_DOWN", view })
        },
        onPointerUp() {
          send({ type: "TABLE.POINTER_UP", view })
        },
      })
    },

    getTableHeadProps(props = {}) {
      const { view = "day" } = props
      return normalize.element({
        ...parts.tableHead.attrs(scope.id),
        "aria-hidden": true,
        dir: prop("dir"),
        "data-view": view,
        "data-disabled": dataAttr(disabled),
      })
    },

    getTableHeaderProps(props = {}) {
      const { view = "day" } = props
      return normalize.element({
        ...parts.tableHeader.attrs(scope.id),
        dir: prop("dir"),
        "data-view": view,
        "data-disabled": dataAttr(disabled),
      })
    },

    getTableBodyProps(props = {}) {
      const { view = "day" } = props
      return normalize.element({
        ...parts.tableBody.attrs(scope.id),
        "data-view": view,
        "data-disabled": dataAttr(disabled),
      })
    },

    getTableRowProps(props = {}) {
      const { view = "day" } = props
      return normalize.element({
        ...parts.tableRow.attrs(scope.id),
        "aria-disabled": ariaAttr(disabled),
        "data-disabled": dataAttr(disabled),
        "data-view": view,
      })
    },

    getWeekNumberHeaderCellProps(props = {}) {
      const { view = "day" } = props
      return normalize.element({
        ...parts.tableCell.attrs(scope.id),
        scope: "col",
        "aria-label": translations.weekColumnHeader,
        "data-view": view,
        "data-type": "week-number",
        "data-disabled": dataAttr(disabled),
      })
    },

    getWeekNumberCellProps(props: WeekNumberCellProps) {
      const { weekIndex, week } = props
      const weekNumber = getWeekNumber(week, locale)
      return normalize.element({
        ...parts.tableCell.attrs(scope.id),
        role: "rowheader",
        "aria-label": translations.weekNumberCell?.(weekNumber),
        "data-view": "day",
        "data-week-index": weekIndex,
        "data-type": "week-number",
        "data-disabled": dataAttr(disabled),
      })
    },

    getDayTableCellState,

    getDayTableCellProps(props) {
      const { value } = props
      const cellState = getDayTableCellState(props)
      return normalize.element({
        ...parts.tableCell.attrs(scope.id),
        role: "gridcell",
        "aria-disabled": ariaAttr(!cellState.selectable),
        "aria-selected": cellState.selected || cellState.inRange,
        "aria-invalid": ariaAttr(cellState.invalid),
        "aria-current": cellState.today ? "date" : undefined,
        "data-value": value.toString(),
      })
    },

    getDayTableCellTriggerProps(props) {
      const { value } = props
      const cellState = getDayTableCellState(props)
      return normalize.element({
        ...parts.tableCellTrigger.attrs(scope.id),
        id: dom.getCellTriggerId(scope, value.toString()),
        role: "button",
        dir: prop("dir"),
        tabIndex: disabled ? -1 : cellState.focused ? 0 : -1,
        "aria-label": translations.dayCell(cellState),
        "aria-disabled": ariaAttr(!cellState.selectable),
        "aria-invalid": ariaAttr(cellState.invalid),
        "data-disabled": dataAttr(cellState.disabled),
        "data-selectable": dataAttr(cellState.selectable),
        "data-selected": dataAttr(cellState.selected),
        "data-value": value.toString(),
        "data-view": "day",
        "data-today": dataAttr(cellState.today),
        "data-focus": dataAttr(cellState.focused),
        "data-unavailable": dataAttr(cellState.unavailable),
        ...getRangeAttrs(cellState),
        "data-outside-range": dataAttr(cellState.outsideRange),
        "data-weekend": dataAttr(cellState.weekend),
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          if (!cellState.selectable) return
          // An outside day's cell goes away when its month comes into view
          send({ type: "CELL.CLICK", cell: "day", value, focus: cellState.outsideRange, src: "item-select" })
        },
        onPointerMove: isRangePicker
          ? (event) => {
              if (event.pointerType === "touch") return
              if (!cellState.selectable) return
              const focus = !scope.isActiveElement(event.currentTarget)
              if (hoveredValue && isEqualDay(value, hoveredValue)) return
              send({
                type: "CELL.POINTER_MOVE",
                cell: "day",
                value,
                focus,
                outsideRange: cellState.outsideRange,
              })
            }
          : undefined,
      })
    },

    getMonthTableCellState,

    getMonthTableCellProps(props) {
      const { value, columns } = props
      const cellState = getMonthTableCellState(props)
      return normalize.element({
        ...parts.tableCell.attrs(scope.id),
        dir: prop("dir"),
        colSpan: columns,
        role: "gridcell",
        "aria-selected": ariaAttr(cellState.selected || cellState.inRange),
        "data-selected": dataAttr(cellState.selected),
        "aria-disabled": ariaAttr(!cellState.selectable),
        "data-value": value,
      })
    },

    getMonthTableCellTriggerProps(props) {
      const { value } = props
      const cellState = getMonthTableCellState(props)
      return normalize.element({
        ...parts.tableCellTrigger.attrs(scope.id),
        id: dom.getCellTriggerId(scope, value.toString()),
        role: "button",
        dir: prop("dir"),
        tabIndex: disabled ? -1 : cellState.focused ? 0 : -1,
        "aria-label": cellState.valueText,
        "aria-disabled": ariaAttr(!cellState.selectable),
        "data-disabled": dataAttr(!cellState.selectable),
        "data-selectable": dataAttr(cellState.selectable),
        "data-selected": dataAttr(cellState.selected),
        "data-value": value,
        "data-view": "month",
        "data-focus": dataAttr(cellState.focused),
        "data-outside-range": dataAttr(cellState.outsideRange),
        ...getRangeAttrs(cellState),
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          if (!cellState.selectable) return
          send({ type: "CELL.CLICK", cell: "month", value, src: "item-select" })
        },
        onPointerMove: isRangePicker
          ? (event) => {
              if (event.pointerType === "touch") return
              if (!cellState.selectable) return
              const focus = !scope.isActiveElement(event.currentTarget)
              if (hoveredValue && cellState.value && isEqualMonth(cellState.value, hoveredValue)) return
              send({ type: "CELL.POINTER_MOVE", cell: "month", value: cellState.value, focus })
            }
          : undefined,
      })
    },

    getYearTableCellState,

    getYearTableCellProps(props) {
      const { value, columns } = props
      const cellState = getYearTableCellState(props)
      return normalize.element({
        ...parts.tableCell.attrs(scope.id),
        dir: prop("dir"),
        colSpan: columns,
        role: "gridcell",
        "aria-selected": ariaAttr(cellState.selected || cellState.inRange),
        "data-selected": dataAttr(cellState.selected),
        "aria-disabled": ariaAttr(!cellState.selectable),
        "data-value": value,
      })
    },

    getYearTableCellTriggerProps(props) {
      const { value } = props
      const cellState = getYearTableCellState(props)
      return normalize.element({
        ...parts.tableCellTrigger.attrs(scope.id),
        id: dom.getCellTriggerId(scope, value.toString()),
        role: "button",
        dir: prop("dir"),
        tabIndex: disabled ? -1 : cellState.focused ? 0 : -1,
        "aria-label": cellState.valueText,
        "aria-disabled": ariaAttr(!cellState.selectable),
        "data-disabled": dataAttr(!cellState.selectable),
        "data-selectable": dataAttr(cellState.selectable),
        "data-selected": dataAttr(cellState.selected),
        "data-value": value,
        "data-view": "year",
        "data-focus": dataAttr(cellState.focused),
        "data-outside-range": dataAttr(cellState.outsideRange),
        ...getRangeAttrs(cellState),
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          if (!cellState.selectable) return
          send({ type: "CELL.CLICK", cell: "year", value, src: "item-select" })
        },
        onPointerMove: isRangePicker
          ? (event) => {
              if (event.pointerType === "touch") return
              if (!cellState.selectable || cellState.outsideRange) return
              const focus = !scope.isActiveElement(event.currentTarget)
              if (hoveredValue && cellState.value && isEqualYear(cellState.value, hoveredValue)) return
              send({ type: "CELL.POINTER_MOVE", cell: "year", value: cellState.value, focus })
            }
          : undefined,
      })
    },

    getNextTriggerProps(props = {}) {
      const { view = "day" } = props
      const isDisabled = disabled || !computed("isNextVisibleRangeValid")
      return normalize.button({
        ...parts.nextTrigger.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getNextTriggerId(scope, view),
        type: "button",
        "aria-label": translations.nextTrigger(view),
        disabled: isDisabled,
        "data-disabled": dataAttr(isDisabled),
        onClick(event) {
          if (event.defaultPrevented) return
          send({ type: "GOTO.NEXT", view })
        },
      })
    },

    getPreviousTriggerProps(props = {}) {
      const { view = "day" } = props
      const isDisabled = disabled || !computed("isPreviousVisibleRangeValid")
      return normalize.button({
        ...parts.previousTrigger.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getPreviousTriggerId(scope, view),
        type: "button",
        "aria-label": translations.previousTrigger(view),
        disabled: isDisabled,
        "data-disabled": dataAttr(isDisabled),
        onClick(event) {
          if (event.defaultPrevented) return
          send({ type: "GOTO.PREV", view })
        },
      })
    },

    getClearTriggerProps() {
      return normalize.button({
        ...parts.clearTrigger.attrs(scope.id),
        dir: prop("dir"),
        type: "button",
        "aria-label": translations.clearTrigger,
        hidden: !selectedValue.length,
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          send({ type: "VALUE.CLEAR", src: "clear-trigger" })
        },
      })
    },

    getTriggerState,
    getTriggerProps() {
      const triggerState = getTriggerState()
      return normalize.button({
        ...parts.trigger.attrs(scope.id),
        id: dom.getTriggerId(scope),
        dir: prop("dir"),
        type: "button",
        "data-placement": triggerState.placement,
        "data-side": triggerState.side,
        "data-align": triggerState.align,
        "aria-label": translations.trigger(triggerState.open),
        "aria-controls": dom.getContentId(scope),
        "aria-expanded": triggerState.open,
        "data-state": triggerState.open ? "open" : "closed",
        "data-placeholder-shown": dataAttr(triggerState.empty),
        "data-invalid": dataAttr(triggerState.invalid),
        "aria-haspopup": "grid",
        disabled: triggerState.disabled,
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          send({ type: "TRIGGER.CLICK", src: "trigger-click" })
        },
      })
    },

    getViewProps(props = {}) {
      const { view = "day" } = props
      return normalize.element({
        ...parts.view.attrs(scope.id),
        "data-view": view,
        hidden: context.get("view") !== view,
      })
    },

    getViewTriggerProps(props = {}) {
      const { view = "day" } = props
      const nextView = getNextView(view, prop("minView"), prop("maxView"))
      const hasNextView = nextView !== view
      const isDisabled = disabled || !hasNextView
      return normalize.button({
        ...parts.viewTrigger.attrs(scope.id),
        "data-view": view,
        dir: prop("dir"),
        id: dom.getViewTriggerId(scope, view),
        type: "button",
        disabled: isDisabled,
        "data-disabled": dataAttr(isDisabled),
        "aria-description": hasNextView ? translations.viewTrigger(view, nextView) : undefined,
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          send({ type: "VIEW.TOGGLE", src: "viewTrigger" })
        },
      })
    },

    getViewControlProps(props = {}) {
      const { view = "day" } = props
      return normalize.element({
        ...parts.viewControl.attrs(scope.id),
        "data-view": view,
        dir: prop("dir"),
      })
    },

    getInputState,
    getInputProps(props = {}) {
      const { index = 0, fixOnBlur = true } = props
      const inputState = getInputState({ index })

      return normalize.input({
        ...parts.input.attrs(scope.id),
        id: dom.getInputId(scope, index),
        "aria-labelledby": prop("field")?.labelId,
        "aria-describedby": prop("field")?.ariaDescribedby,
        autoComplete: "off",
        autoCorrect: "off",
        spellCheck: "false",
        dir: prop("dir"),
        "data-index": index,
        "data-state": inputState.open ? "open" : "closed",
        "data-placeholder-shown": dataAttr(inputState.placeholderShown),
        readOnly: inputState.readOnly,
        disabled: inputState.disabled,
        required: prop("required"),
        "aria-invalid": ariaAttr(inputState.invalid),
        "data-invalid": dataAttr(inputState.invalid),
        placeholder: getFormatHint(),
        defaultValue: inputErrors[index]?.text ?? computed("valueAsString")[index] ?? "",
        onClick(event) {
          if (event.defaultPrevented) return
          if (!prop("openOnClick")) return
          if (!interactive) return
          send({ type: "OPEN", src: "input-click" })
        },
        onFocus() {
          send({ type: "INPUT.FOCUS", index })
        },
        onBlur(event) {
          const value = event.currentTarget.value.trim()
          send({ type: "INPUT.BLUR", value, index, fixOnBlur, src: "input-blur" })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          const keyMap: EventKeyMap<HTMLInputElement> = {
            Enter(event) {
              if (isComposingEvent(event)) return
              const { value } = event.currentTarget
              if (value.trim() === "") return

              send({ type: "INPUT.ENTER", value, index, src: "enter-key" })
            },
            ArrowDown(event) {
              if (!event.altKey) return
              event.preventDefault()
              send({ type: "INPUT.ARROW_DOWN", value: event.currentTarget.value.trim(), index, src: "arrow-key" })
            },
          }

          keyMap[event.key]?.(event)
        },
        onInput(event) {
          if (isInternalChangeEvent(getNativeEvent(event))) return
          send({ type: "INPUT.CHANGE", value: event.currentTarget.value, index, src: "input-change" })
        },
      })
    },

    getHiddenInputProps(props = {}) {
      const { index = 0, name = prop("name") } = props
      return normalize.input({
        ...parts.hiddenInput.attrs(scope.id),
        type: "hidden",
        name,
        disabled,
        defaultValue: selectedValue[index]?.toString() ?? "",
      })
    },

    getMonthSelectProps() {
      return normalize.select({
        ...parts.monthSelect.attrs(scope.id),
        id: dom.getMonthSelectId(scope),
        "aria-label": translations.monthSelect,
        disabled,
        dir: prop("dir"),
        defaultValue: startValue.month,
        onChange(event) {
          focusMonth(Number(event.currentTarget.value))
        },
      })
    },

    getYearSelectProps() {
      return normalize.select({
        ...parts.yearSelect.attrs(scope.id),
        id: dom.getYearSelectId(scope),
        disabled,
        "aria-label": translations.yearSelect,
        dir: prop("dir"),
        defaultValue: startValue.year,
        onChange(event) {
          focusYear(Number(event.currentTarget.value))
        },
      })
    },

    getPositionerProps() {
      return normalize.element({
        ...parts.positioner.attrs(scope.id),
        dir: prop("dir"),
        ...getDismissableLayerAttrs(layer),
        style: {
          ...popperStyles.floating,
          ...getDismissableLayerStyle(layer),
        },
      })
    },

    getPresetTriggerProps(props) {
      const value = Array.isArray(props.value)
        ? props.value
        : getDateRangePreset(props.value, locale, timeZone, startOfWeek)
      const formatter = new DateFormatter(locale, {
        timeZone,
        dateStyle: "long",
        calendar: focusedValue.calendar.identifier,
      })
      const valueAsString = value.filter((item) => item != null).map((item) => formatter.format(item.toDate(timeZone)))
      const available = isAvailable(value)
      return normalize.button({
        ...parts.presetTrigger.attrs(scope.id),
        "aria-label": translations.presetTrigger(valueAsString),
        type: "button",
        disabled: !available || undefined,
        "data-disabled": dataAttr(!available),
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive || !available) return
          send({ type: "PRESET.CLICK", value, src: "item-select" })
        },
      })
    },
  }
}
