import {
  DateFormatter,
  toCalendar,
  toCalendarDateTime,
  toZoned,
  type CalendarIdentifier,
} from "@internationalized/date"
import { createGuards, createMachine, type Params, type PropFn } from "@zag-js/core"
import {
  alignDate,
  constrainValue,
  formatSelectedDate,
  getAdjustedDateFn,
  getDecadeRange,
  getEndDate,
  getNextPage,
  getNextSection,
  getPreviousPage,
  getPreviousSection,
  getTodayDate,
  isDateEqual,
  isDateOutsideRange,
  isNextRangeInvalid,
  isPreviousRangeInvalid,
  parseDateString,
  type AdjustDateReturn,
} from "@zag-js/utils/date"
import { isDismissedFromOutside, type LayerSnapshot } from "@zag-js/dom-query/dismissable"
import { trackPopup } from "@zag-js/dom-query/popup"
import { addDomEvent, AnimationFrame, isFocusOutside } from "@zag-js/dom-query"
import { disableTextSelection, restoreTextSelection } from "@zag-js/dom-query/drag"
import { clearCustomValidity, dispatchInputValueEvent, setElementValue, trackFormControl } from "@zag-js/dom-query/form"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import { getPlacement, type Placement } from "@zag-js/popper"
import { isEqual } from "@zag-js/utils/object"
import * as dom from "./date-picker.dom"
import type {
  DatePickerSchema,
  DateValue,
  DateView,
  OpenChangeReason,
  ValueChangeReason,
  InputError,
  ValueInvalidReason,
} from "./date-picker.types"
import {
  adjustStartAndEndDate,
  clampView,
  eachView,
  getInvalidMessage,
  getLimitError,
  getNextView,
  getPreviousView,
  getTimeZone,
  getValueAsString,
  getVisibleRangeText,
  isDateArrayEqual,
  isAboveMinView,
  isBelowMinView,
  isSelectionAvailable,
  isValidDate,
  sortDates,
} from "./date-picker.utils"

const { and } = createGuards<DatePickerSchema>()

export const machine = createMachine<DatePickerSchema>({
  props({ props }) {
    const locale = props.locale || "en-US"
    const selectionMode = props.selectionMode || "single"
    const numOfMonths = props.numOfMonths || 1

    const calendar = resolveCalendar(locale, props.createCalendar)

    // Helper to convert dates to resolved calendar
    const toTargetCalendar = (date: DateValue) => {
      if (!calendar) return date
      if (date.calendar.identifier === calendar.identifier) return date
      return toCalendar(date, calendar)
    }

    const defaultValue = props.defaultValue ? sortDates(props.defaultValue).map(toTargetCalendar) : undefined
    const value = props.value ? sortDates(props.value).map(toTargetCalendar) : undefined

    const toFocusable = (date: DateValue | undefined) =>
      date && constrainValue(toTargetCalendar(date), props.min, props.max)

    // get the initial view
    const minView: DateView = props.minView || "day"
    const maxView: DateView = props.maxView || "year"
    const defaultView = clampView(props.defaultView || props.view || minView, minView, maxView)

    return {
      locale,
      numOfMonths,
      selectionMode,
      minView,
      maxView,
      allowOutsideDaySelection: false,
      modal: false,
      closeOnSelect: true,
      format(date, { locale, timeZone }) {
        const formatter = new DateFormatter(locale, {
          timeZone,
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          calendar: calendar?.identifier,
        })
        return formatter.format(date.toDate(timeZone))
      },
      parse(value, { locale, timeZone }) {
        return parseDateString(value, locale, timeZone, calendar)
      },
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
      focusedValue: toFocusable(props.focusedValue),
      defaultFocusedValue: toFocusable(props.defaultFocusedValue),
      value,
      defaultValue: defaultValue ?? [],
      defaultView,
      positioning: {
        placement: "bottom",
        ...props.positioning,
      },
    }
  },

  initialState({ prop }) {
    const open = prop("inline") || (prop("open") ?? prop("defaultOpen"))
    return open ? "open" : "idle"
  },

  refs() {
    return {
      closeRequest: undefined,
      requestedValue: undefined,
      announcer: undefined,
      validityMessages: [],
      syncFrame: AnimationFrame.create(),
      focusFrame: AnimationFrame.create(),
      cellFocusFrame: AnimationFrame.create(),
    }
  },

  context({ prop, bindable, getContext, getEvent, getRefs }) {
    return {
      layer: bindable<LayerSnapshot | null>(() => ({
        defaultValue: null,
      })),
      focusedValue: bindable<DateValue>(() => ({
        defaultValue: getInitialFocusedDate(prop),
        value: prop("focusedValue"),
        isEqual: isDateEqual,
        hash: (v) => v.toString(),
        sync: true,
        onChange(focusedValue) {
          const context = getContext()
          const view = context.get("view")
          const value = context.get("value")
          const valueAsString = getValueAsString(value, prop)
          prop("onFocusChange")?.({ value, valueAsString, view, focusedValue })
        },
      })),
      fieldsetDisabled: bindable(() => ({
        defaultValue: false,
      })),
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        isEqual: isDateArrayEqual,
        hash: (v) => v.map((date) => date?.toString() ?? "").join(","),
        onChange(value) {
          const context = getContext()
          getRefs().set("requestedValue", value)
          const valueAsString = getValueAsString(value, prop)
          const reason = getEvent().src as ValueChangeReason | undefined
          prop("onValueChange")?.({ value, valueAsString, view: context.get("view"), reason })
        },
      })),
      inputValue: bindable<DatePickerSchema["context"]["inputValue"]>(() => ({
        defaultValue: { index: 0, value: "" },
        isEqual: (a, b) => a.index === b?.index && a.value === b?.value,
        hash: (a) => `${a.index}:${a.value}`,
      })),
      inputErrors: bindable<DatePickerSchema["context"]["inputErrors"]>(() => ({
        defaultValue: [],
        isEqual,
      })),
      activeIndex: bindable(() => ({
        defaultValue: 0,
        sync: true,
      })),
      hoveredValue: bindable<DateValue | null>(() => ({
        defaultValue: null,
        isEqual: isDateEqual,
      })),
      today: bindable<DateValue | null>(() => ({
        // A passed zone gives the same day on the server and in the browser
        defaultValue: prop("timeZone") ? getTodayDate(prop("timeZone")!) : null,
        isEqual: isDateEqual,
      })),
      view: bindable(() => ({
        defaultValue: prop("defaultView"),
        value: prop("view"),
        onChange(value) {
          prop("onViewChange")?.({ view: value })
        },
      })),
      startValue: bindable(() => {
        return {
          defaultValue: alignDate(
            getInitialFocusedDate(prop),
            "start",
            { months: prop("numOfMonths") },
            prop("locale"),
          ),
          isEqual: isDateEqual,
          hash: (v) => v.toString(),
        }
      }),
      currentPlacement: bindable<Placement | undefined>(() => ({
        defaultValue: undefined,
      })),
      restoreFocus: bindable<boolean | undefined>(() => ({
        defaultValue: false,
      })),
    }
  },

  computed: {
    isInteractive: ({ prop, context }) => !prop("disabled") && !context.get("fieldsetDisabled") && !prop("readOnly"),
    visibleDuration: ({ prop }) => ({ months: prop("numOfMonths") }),
    endValue: ({ context, computed }) => getEndDate(context.get("startValue"), computed("visibleDuration")),
    visibleRange: ({ context, computed }) => ({ start: context.get("startValue"), end: computed("endValue") }),
    visibleRangeText: ({ context, prop, computed }) =>
      getVisibleRangeText({
        view: context.get("view"),
        startValue: context.get("startValue"),
        endValue: computed("endValue"),
        locale: prop("locale"),
        timeZone: getTimeZone(prop),
        selectionMode: prop("selectionMode"),
      }),
    isPreviousVisibleRangeValid: ({ context, prop }) =>
      !isPreviousRangeInvalid(context.get("startValue"), prop("min"), prop("max")),
    isNextVisibleRangeValid: ({ prop, computed }) =>
      !isNextRangeInvalid(computed("endValue"), prop("min"), prop("max")),
    valueAsString: ({ context, prop }) => getValueAsString(context.get("value"), prop),
  },

  effects: ["setupLiveRegion", "trackFormControl"],

  entry: ["setToday"],
  exit: ["cancelFrames"],

  watch({ track, prop, context, action, computed }) {
    track([() => prop("locale")], () => {
      action(["setStartValue", "syncInputElement"])
    })

    track([() => context.hash("focusedValue")], () => {
      action(["setStartValue", "focusActiveCellIfNeeded"])
    })

    // Ensure the month/year select reflect the actual visible start value
    track([() => context.hash("startValue")], () => {
      action(["syncMonthSelectElement", "syncYearSelectElement", "invokeOnVisibleRangeChange"])
    })

    track([() => context.hash("inputValue")], () => {
      action(["syncInputValue"])
    })

    track([() => context.hash("value")], () => {
      action(["clearOwnerInputErrors", "syncInputElement", "focusOwnerValue"])
    })

    track([() => computed("valueAsString").toString()], () => {
      action(["announceValueText"])
    })

    track([() => context.get("view")], () => {
      action(["focusActiveCell"])
    })

    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
  },

  on: {
    "VALUE.SET": {
      actions: ["setDateValue", "setFocusedDate"],
    },
    "VIEW.SET": {
      actions: ["setView"],
    },
    "FOCUS.SET": {
      actions: ["setFocusedDate"],
    },
    "VALUE.RESET": {
      actions: ["setInitialValue", "setInitialFocusedDate", "syncInputElement"],
    },
    "VALUE.CLEAR": {
      actions: [
        "clearDateValue",
        "clearFocusedDate",
        "setActiveIndexToStart",
        "clearHoveredDate",
        "focusFirstInputElement",
      ],
    },
    "INPUT.CHANGE": [
      {
        guard: "isInputValueEmpty",
        actions: ["setInputValue", "checkInputText", "clearDateValue", "clearFocusedDate"],
      },
      {
        actions: ["setInputValue", "checkInputText", "focusParsedDate"],
      },
    ],
    "INPUT.ENTER": {
      actions: ["focusParsedDate", "selectParsedDate"],
    },
    "INPUT.FOCUS": {
      actions: ["setActiveIndex"],
    },
    "INPUT.BLUR": [
      {
        guard: "shouldFixOnBlur",
        actions: ["setActiveIndexToStart", "selectParsedDate"],
      },
      {
        actions: ["setActiveIndexToStart"],
      },
    ],
    // A preset outside the open popover only sets the value
    "PRESET.CLICK": [
      {
        guard: "isOpenControlled",
        actions: ["setDateValue", "setFocusedDate"],
      },
      {
        target: "focused",
        actions: ["setDateValue", "setFocusedDate", "focusInputElement"],
      },
    ],
    "GOTO.NEXT": [
      {
        guard: "isYearView",
        actions: ["focusNextDecade", "announceVisibleRange"],
      },
      {
        guard: "isMonthView",
        actions: ["focusNextYear", "announceVisibleRange"],
      },
      {
        actions: ["focusNextPage"],
      },
    ],
    "GOTO.PREV": [
      {
        guard: "isYearView",
        actions: ["focusPreviousDecade", "announceVisibleRange"],
      },
      {
        guard: "isMonthView",
        actions: ["focusPreviousYear", "announceVisibleRange"],
      },
      {
        actions: ["focusPreviousPage"],
      },
    ],
  },

  states: {
    idle: {
      tags: ["closed"],
      on: {
        "CONTROLLED.OPEN": {
          target: "open",
          actions: ["resetView", "focusOpeningDate", "setInitialFocus"],
        },
        "TRIGGER.CLICK": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["resetView", "focusOpeningDate", "setInitialFocus", "invokeOnOpen"],
          },
        ],
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["resetView", "focusOpeningDate", "setInitialFocus", "invokeOnOpen"],
          },
        ],
        "INPUT.ARROW_DOWN": [
          {
            guard: "isOpenControlled",
            actions: ["selectParsedDate", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["selectParsedDate", "resetView", "focusInputDate", "setInitialFocus", "invokeOnOpen"],
          },
        ],
      },
    },

    focused: {
      tags: ["closed"],
      on: {
        "CONTROLLED.OPEN": {
          target: "open",
          actions: ["resetView", "focusOpeningDate", "setInitialFocus"],
        },
        "TRIGGER.CLICK": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["resetView", "focusOpeningDate", "setInitialFocus", "invokeOnOpen"],
          },
        ],
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["resetView", "focusOpeningDate", "setInitialFocus", "invokeOnOpen"],
          },
        ],
        "INPUT.ARROW_DOWN": [
          {
            guard: "isOpenControlled",
            actions: ["selectParsedDate", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["selectParsedDate", "resetView", "focusInputDate", "setInitialFocus", "invokeOnOpen"],
          },
        ],
      },
    },

    open: {
      tags: ["open"],
      entry: ["resumeRangeSelection"],
      effects: ["trackCloseRequest", "trackPopup", "trackPositioning"],
      exit: ["clearHoveredDate"],
      on: {
        "INPUT.ARROW_DOWN": {
          actions: ["selectParsedDate", "setInitialFocus"],
        },
        "CONTROLLED.CLOSE": [
          {
            guard: and("shouldRestoreFocus", "isInteractOutsideEvent"),
            target: "focused",
            actions: ["restoreFocusToTrigger"],
          },
          {
            guard: "shouldRestoreFocus",
            target: "focused",
            actions: ["restoreFocusToInput"],
          },
          {
            target: "idle",
          },
        ],
        "PRESET.CLICK": [
          {
            guard: "isInline",
            actions: ["setDateValue", "setFocusedDate"],
          },
          {
            guard: "isOpenControlled",
            actions: ["setDateValue", "setFocusedDate", "invokeOnClose"],
          },
          {
            target: "focused",
            actions: ["setDateValue", "setFocusedDate", "invokeOnClose", "focusInputElement"],
          },
        ],
        "CELL.CLICK": [
          {
            guard: "isAboveMinView",
            actions: ["setFocusedValueForView", "setPreviousView"],
          },
          {
            guard: and("isRangePicker", "hasSelectedRange"),
            actions: ["setFocusedDate", "setActiveIndexToStart", "resetSelection", "setActiveIndexToEnd"],
          },
          {
            guard: and("isRangePicker", "isSelectingEndDate", "closeOnSelect", "isOpenControlled"),
            actions: [
              "setFocusedDate",
              "setSelectedDate",
              "setActiveIndexToStart",
              "clearHoveredDate",
              "invokeOnClose",
              "setRestoreFocus",
            ],
          },
          {
            guard: and("isRangePicker", "isSelectingEndDate", "closeOnSelect"),
            target: "focused",
            actions: [
              "setFocusedDate",
              "setSelectedDate",
              "setActiveIndexToStart",
              "clearHoveredDate",
              "invokeOnClose",
              "restoreFocusToInput",
            ],
          },
          {
            guard: and("isRangePicker", "isSelectingEndDate"),
            actions: ["setFocusedDate", "setSelectedDate", "setActiveIndexToStart", "clearHoveredDate"],
          },
          {
            guard: "isRangePicker",
            actions: ["setFocusedDate", "setSelectedDate", "setActiveIndexToEnd"],
          },
          {
            guard: and("isMultiPicker", "canSelectDate"),
            actions: ["setFocusedDate", "toggleSelectedDate"],
          },
          {
            guard: "isMultiPicker",
            actions: ["setFocusedDate"],
          },
          {
            guard: and("closeOnSelect", "isOpenControlled"),
            actions: ["setFocusedDate", "setSelectedDate", "invokeOnClose"],
          },
          {
            guard: "closeOnSelect",
            target: "focused",
            actions: ["setFocusedDate", "setSelectedDate", "invokeOnClose", "restoreFocusToInput"],
          },
          {
            actions: ["setFocusedDate", "setSelectedDate"],
          },
        ],
        "CELL.POINTER_MOVE": [
          {
            guard: and("isRangePicker", "isSelectingEndDate", "isDayPointerMoveOutsideVisibleMonth"),
            actions: ["setHoveredDate"],
          },
          {
            guard: and("isRangePicker", "isSelectingEndDate"),
            actions: ["setHoveredDate", "setFocusedDate"],
          },
        ],
        "TABLE.POINTER_LEAVE": {
          guard: "isRangePicker",
          actions: ["clearHoveredDate"],
        },
        "TABLE.POINTER_DOWN": {
          actions: ["disableTextSelection"],
        },
        "TABLE.POINTER_UP": {
          actions: ["enableTextSelection"],
        },
        "TABLE.ESCAPE": [
          {
            guard: "isOpenControlled",
            actions: ["focusFirstSelectedDate", "invokeOnClose"],
          },
          {
            target: "focused",
            actions: ["focusFirstSelectedDate", "invokeOnClose", "restoreFocusToTrigger"],
          },
        ],
        "TABLE.ENTER": [
          {
            guard: "isAboveMinView",
            actions: ["setPreviousView"],
          },
          {
            guard: and("isRangePicker", "hasSelectedRange"),
            actions: [
              "setActiveIndexToStart",
              "resetSelection",
              "setActiveIndexToEnd",
              "focusNextDay",
              "previewFocusedDate",
            ],
          },
          {
            guard: and("isRangePicker", "isSelectingEndDate", "closeOnSelect", "isOpenControlled"),
            actions: ["setSelectedDate", "setActiveIndexToStart", "clearHoveredDate", "invokeOnClose"],
          },
          {
            guard: and("isRangePicker", "isSelectingEndDate", "closeOnSelect"),
            target: "focused",
            actions: [
              "setSelectedDate",
              "setActiveIndexToStart",
              "clearHoveredDate",
              "invokeOnClose",
              "restoreFocusToInput",
            ],
          },
          {
            guard: and("isRangePicker", "isSelectingEndDate"),
            actions: ["setSelectedDate", "setActiveIndexToStart", "clearHoveredDate"],
          },
          {
            guard: "isRangePicker",
            actions: ["setSelectedDate", "setActiveIndexToEnd", "focusNextDay", "previewFocusedDate"],
          },
          {
            guard: and("isMultiPicker", "canSelectDate"),
            actions: ["toggleSelectedDate"],
          },
          {
            guard: "isMultiPicker",
          },
          {
            guard: and("closeOnSelect", "isOpenControlled"),
            actions: ["selectFocusedDate", "invokeOnClose"],
          },
          {
            guard: "closeOnSelect",
            target: "focused",
            actions: ["selectFocusedDate", "invokeOnClose", "restoreFocusToInput"],
          },
          {
            actions: ["selectFocusedDate"],
          },
        ],
        "TABLE.ARROW_RIGHT": [
          {
            guard: "isMonthView",
            actions: ["focusNextMonth", "previewFocusedDate"],
          },
          {
            guard: "isYearView",
            actions: ["focusNextYear", "previewFocusedDate"],
          },
          {
            actions: ["focusNextDay", "previewFocusedDate"],
          },
        ],
        "TABLE.ARROW_LEFT": [
          {
            guard: "isMonthView",
            actions: ["focusPreviousMonth", "previewFocusedDate"],
          },
          {
            guard: "isYearView",
            actions: ["focusPreviousYear", "previewFocusedDate"],
          },
          {
            actions: ["focusPreviousDay", "previewFocusedDate"],
          },
        ],
        "TABLE.ARROW_UP": [
          {
            guard: "isMonthView",
            actions: ["focusPreviousMonthColumn", "previewFocusedDate"],
          },
          {
            guard: "isYearView",
            actions: ["focusPreviousYearColumn", "previewFocusedDate"],
          },
          {
            actions: ["focusPreviousWeek", "previewFocusedDate"],
          },
        ],
        "TABLE.ARROW_DOWN": [
          {
            guard: "isMonthView",
            actions: ["focusNextMonthColumn", "previewFocusedDate"],
          },
          {
            guard: "isYearView",
            actions: ["focusNextYearColumn", "previewFocusedDate"],
          },
          {
            actions: ["focusNextWeek", "previewFocusedDate"],
          },
        ],
        "TABLE.PAGE_UP": [
          {
            guard: "isMonthView",
            actions: ["focusPreviousYear", "previewFocusedDate"],
          },
          {
            guard: "isYearView",
            actions: ["focusPreviousDecade", "previewFocusedDate"],
          },
          {
            actions: ["focusPreviousSection", "previewFocusedDate"],
          },
        ],
        "TABLE.PAGE_DOWN": [
          {
            guard: "isMonthView",
            actions: ["focusNextYear", "previewFocusedDate"],
          },
          {
            guard: "isYearView",
            actions: ["focusNextDecade", "previewFocusedDate"],
          },
          {
            actions: ["focusNextSection", "previewFocusedDate"],
          },
        ],
        "TABLE.HOME": [
          {
            guard: "isMonthView",
            actions: ["focusFirstMonth", "previewFocusedDate"],
          },
          {
            guard: "isYearView",
            actions: ["focusFirstYear", "previewFocusedDate"],
          },
          {
            actions: ["focusSectionStart", "previewFocusedDate"],
          },
        ],
        "TABLE.END": [
          {
            guard: "isMonthView",
            actions: ["focusLastMonth", "previewFocusedDate"],
          },
          {
            guard: "isYearView",
            actions: ["focusLastYear", "previewFocusedDate"],
          },
          {
            actions: ["focusSectionEnd", "previewFocusedDate"],
          },
        ],
        "TRIGGER.CLICK": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "focused",
            actions: ["invokeOnClose"],
          },
        ],
        "VIEW.TOGGLE": {
          actions: ["setNextView"],
        },
        INTERACT_OUTSIDE: [
          {
            guard: "isOpenControlled",
            actions: ["setActiveIndexToStart", "invokeOnClose"],
          },
          {
            guard: "shouldRestoreFocus",
            target: "focused",
            actions: ["setActiveIndexToStart", "invokeOnClose", "restoreFocusToTrigger"],
          },
          {
            target: "idle",
            actions: ["setActiveIndexToStart", "invokeOnClose"],
          },
        ],
        CLOSE: [
          {
            guard: "isOpenControlled",
            actions: ["setActiveIndexToStart", "invokeOnClose"],
          },
          {
            target: "idle",
            actions: ["setActiveIndexToStart", "invokeOnClose"],
          },
        ],
      },
    },
  },

  implementations: {
    guards: {
      isAboveMinView: ({ context, prop }) => isAboveMinView(context.get("view"), prop("minView")),
      isMonthView: ({ context, event }) => (event.view || context.get("view")) === "month",
      isYearView: ({ context, event }) => (event.view || context.get("view")) === "year",
      isRangePicker: ({ prop }) => prop("selectionMode") === "range",
      hasSelectedRange: ({ context }) => context.get("value").length === 2,
      isMultiPicker: ({ prop }) => prop("selectionMode") === "multiple",
      canSelectDate: (params) => {
        const { context, prop, event } = params
        const maxSelectedDates = prop("maxSelectedDates")
        if (maxSelectedDates == null) return true
        const existingValues = context.get("value")
        // Normalize month/year cells numeric valueto a DateValue
        const currentValue = normalizeValue(params, event.value ?? context.get("focusedValue"))
        // Allow if deselecting (date already selected)
        const isDeselecting = existingValues.some((date) => isDateEqual(date, currentValue))
        if (isDeselecting) return true
        // Block if we've reached the maximum
        return existingValues.length < maxSelectedDates
      },
      shouldRestoreFocus: ({ context }) => !!context.get("restoreFocus"),
      isSelectingEndDate: ({ context }) => context.get("activeIndex") === 1,
      closeOnSelect: ({ prop }) => !!prop("closeOnSelect"),
      isOpenControlled: ({ prop }) => prop("open") != undefined || !!prop("inline"),
      isInline: ({ prop }) => !!prop("inline"),
      isInteractOutsideEvent: ({ event }) => event.previousEvent?.type === "INTERACT_OUTSIDE",
      isInputValueEmpty: ({ event }) => event.value.trim() === "",
      shouldFixOnBlur: ({ event }) => !!event.fixOnBlur,
      isDayPointerMoveOutsideVisibleMonth: ({ event }) => event.cell === "day" && event.outsideRange === true,
    },

    effects: {
      // A close request lasts until the user's next key or press. On the window, so it's dropped before that
      // key or press asks to close
      trackCloseRequest({ scope, refs }) {
        const forget = () => refs.set("closeRequest", undefined)
        forget()
        const win = scope.getWin()
        const stopKeys = addDomEvent(win, "keydown", forget, { capture: true })
        const stopPresses = addDomEvent(win, "pointerdown", forget, { capture: true })
        return () => {
          stopKeys()
          stopPresses()
        }
      },

      trackPositioning({ context, prop, scope }) {
        if (prop("inline")) return

        if (!context.get("currentPlacement")) {
          context.set("currentPlacement", prop("positioning").placement)
        }
        const anchorEl = dom.getControlEl(scope)
        const getPositionerEl = () => dom.getPositionerEl(scope)
        return getPlacement(anchorEl, getPositionerEl, {
          ...prop("positioning"),
          defer: true,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },

      setupLiveRegion({ scope, refs }) {
        const doc = scope.getDoc()
        refs.set("announcer", createLiveRegion({ level: "assertive", document: doc }))
        return () => refs.get("announcer")?.destroy?.()
      },

      trackFormControl({ context, scope, send }) {
        return trackFormControl(dom.getInputEls(scope)[0], {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            send({ type: "VALUE.RESET", src: "form-reset" })
          },
        })
      },

      trackPopup({ scope, send, context, prop, watchEffect }) {
        if (prop("inline")) return

        return watchEffect([() => prop("modal")], () => {
          const modal = prop("modal")
          // the inputs and triggers stay clickable while a modal calendar blocks the page
          const controlEls = modal
            ? [() => dom.getControlEl(scope), () => dom.getTriggerEl(scope), () => dom.getClearTriggerEl(scope)]
            : []

          // the machine moves focus itself, so this only tracks the layer
          return trackPopup(
            () => dom.getContentEl(scope),
            () => ({
              type: "popover",
              modal: modal ? "pointer" : false,
              manageFocus: false,
              id: scope.id,
              parentId: prop("parentId"),
              getRootNode: scope.getRootNode,
              getTriggerEls: () => [...dom.getInputEls(scope), dom.getTriggerEl(scope), dom.getClearTriggerEl(scope)],
              persistentElements: [...(prop("persistentElements") ?? []), ...controlEls],
              onLayerChange: (layer) => context.set("layer", layer),
              closeWatcher: true,
              onDismiss(details) {
                const { reason } = details
                if (reason === "escape-key") {
                  send({ type: "TABLE.ESCAPE", src: "escape-key", focusVisible: true })
                  return
                }
                if (isDismissedFromOutside(details)) {
                  context.set("restoreFocus", !(details.focusable || details.contextmenu))
                }
                send({ type: "INTERACT_OUTSIDE", src: reason, focusVisible: false })
              },
            }),
          )
        })
      },
    },

    actions: {
      setNextView({ context, prop }) {
        const nextView = getNextView(context.get("view"), prop("minView"), prop("maxView"))
        context.set("view", nextView)
      },

      setPreviousView({ context, prop }) {
        const prevView = getPreviousView(context.get("view"), prop("minView"), prop("maxView"))
        context.set("view", prevView)
      },

      setView({ context, event }) {
        context.set("view", event.view)
      },

      setRestoreFocus({ context }) {
        context.set("restoreFocus", true)
      },

      announceValueText({ context, prop, refs }) {
        const value = context.get("value")
        const locale = prop("locale")
        const timeZone = getTimeZone(prop)

        let announceText: string
        if (prop("selectionMode") === "range") {
          const [startDate, endDate] = value
          if (startDate && endDate) {
            announceText = formatSelectedDate(startDate, endDate, locale, timeZone)
          } else if (startDate) {
            announceText = formatSelectedDate(startDate, null, locale, timeZone)
          } else if (endDate) {
            announceText = formatSelectedDate(endDate, null, locale, timeZone)
          } else {
            announceText = ""
          }
        } else {
          announceText = value
            .map((date) => formatSelectedDate(date, null, locale, timeZone))
            .filter(Boolean)
            .join(",")
        }

        refs.get("announcer")?.announce(announceText, 3000)
      },

      announceVisibleRange({ computed, refs }) {
        const { formatted } = computed("visibleRangeText")
        refs.get("announcer")?.announce(formatted)
      },

      disableTextSelection({ scope }) {
        disableTextSelection({ target: dom.getContentEl(scope), doc: scope.getDoc() })
      },

      enableTextSelection({ scope }) {
        restoreTextSelection({ doc: scope.getDoc(), target: dom.getContentEl(scope) })
      },

      focusFirstSelectedDate(params) {
        const { context } = params
        if (!context.get("value").length) return
        setFocusedValue(params, context.get("value")[0])
      },

      focusOpeningDate(params) {
        setFocusedValue(params, getOpeningDate(params))
      },

      // A value the owner set, rather than one the user picked
      focusOwnerValue(params) {
        const { context, refs } = params
        const ownerValue = isOwnerValue(params)
        refs.set("requestedValue", undefined)
        if (ownerValue) setFocusedValue(params, context.get("value").find(Boolean))
      },

      setInitialFocusedDate(params) {
        setFocusedValue(params, params.context.initial("focusedValue"))
      },

      clearOwnerInputErrors(params) {
        if (isOwnerValue(params)) params.context.set("inputErrors", [])
      },

      syncInputElement(params) {
        const { scope, context, computed, refs } = params
        const inputHash = context.hash("inputValue")
        refs.get("syncFrame").request(() => {
          const typedIndex = context.hash("inputValue") === inputHash ? -1 : context.get("inputValue").index
          const inputEls = dom.getInputEls(scope)
          inputEls.forEach((inputEl, index) => {
            // Text typed since, or marked invalid, stays
            if (index === typedIndex || context.get("inputErrors")[index]) return
            setInputValidity(params, index, undefined)
            dispatchInputValueEvent(inputEl, { value: computed("valueAsString")[index] || "" })
          })
        }, scope.getWin())
      },

      setFocusedDate(params) {
        const { event } = params
        const value = Array.isArray(event.value) ? event.value[0] : event.value
        setFocusedValue(params, value)
      },

      setFocusedValueForView(params) {
        const { context, event } = params
        setFocusedValue(params, context.get("focusedValue").set({ [context.get("view")]: event.value }))
      },

      focusNextMonth(params) {
        const { context } = params
        setFocusedValue(params, context.get("focusedValue").add({ months: 1 }))
      },

      focusPreviousMonth(params) {
        const { context } = params
        setFocusedValue(params, context.get("focusedValue").subtract({ months: 1 }))
      },

      setDateValue(params) {
        const { event, prop } = params
        if (!Array.isArray(event.value)) return
        const value = event.value.map((date: DateValue) => constrainValue(date, prop("min"), prop("max")))
        if (!isAvailable(value, prop)) return
        setPickedValue(params, value)
      },

      clearDateValue(params) {
        const { context, event, prop } = params
        // Emptying one input of a range keeps the other end
        if (prop("selectionMode") === "range" && event.index != null) {
          const values = Array.from(context.get("value"))
          values[event.index] = undefined as unknown as DateValue
          context.set("value", values.some(Boolean) ? values : [])
          return
        }
        setPickedValue(params, [])
      },

      setInitialValue(params) {
        setPickedValue(params, params.context.initial("value") ?? [])
      },

      setSelectedDate(params) {
        const { context, event } = params
        const values = Array.from(context.get("value"))
        const activeIndex = context.get("activeIndex")
        const existingValue = values[activeIndex]
        const newValue = normalizeValue(params, event.value ?? context.get("focusedValue"))
        values[activeIndex] = preserveTime(existingValue, newValue)
        setPickedValue(params, adjustStartAndEndDate(values))
      },

      resetSelection(params) {
        const { context, event } = params
        const existingValue = context.get("value")[0]
        const newValue = normalizeValue(params, event.value ?? context.get("focusedValue"))
        setPickedValue(params, [preserveTime(existingValue, newValue)])
      },

      toggleSelectedDate(params) {
        const { context, event } = params
        const currentValue = normalizeValue(params, event.value ?? context.get("focusedValue"))
        const existingValues = context.get("value")
        const index = existingValues.findIndex((date) => isDateEqual(date, currentValue))

        if (index === -1) {
          // Adding a new date - each date in multi-select is independent (no time inheritance)
          const values = [...existingValues, currentValue]
          setPickedValue(params, sortDates(values))
        } else {
          const values = Array.from(existingValues)
          values.splice(index, 1)
          setPickedValue(params, sortDates(values))
        }
      },

      // Read here, in the browser, so a server render and the first client render agree
      setToday({ context, prop }) {
        context.set("today", getTodayDate(getTimeZone(prop), context.get("focusedValue").calendar))
      },

      setHoveredDate({ context, event }) {
        context.set("hoveredValue", event.value)
      },

      clearHoveredDate({ context }) {
        context.set("hoveredValue", null)
      },

      selectFocusedDate(params) {
        const { context, prop } = params
        const values = Array.from(context.get("value"))
        const activeIndex = context.get("activeIndex")
        const existingValue = values[activeIndex]
        const newValue = context.get("focusedValue").copy()
        values[activeIndex] = preserveTime(existingValue, newValue)
        const nextValues = adjustStartAndEndDate(values)
        if (isAvailable(nextValues, prop)) setPickedValue(params, nextValues)

        // always sync the input value, even if the selecteddate is not changed
        // e.g. selected value is 02/28/2024, and the input value changed to 02/28
        syncInputText(params, activeIndex)
      },

      focusPreviousDay(params) {
        const { context } = params
        const nextValue = context.get("focusedValue").subtract({ days: 1 })
        setFocusedValue(params, nextValue)
      },

      focusNextDay(params) {
        const { context } = params
        const nextValue = context.get("focusedValue").add({ days: 1 })
        setFocusedValue(params, nextValue)
      },

      focusPreviousWeek(params) {
        const { context } = params
        const nextValue = context.get("focusedValue").subtract({ weeks: 1 })
        setFocusedValue(params, nextValue)
      },

      focusNextWeek(params) {
        const { context } = params
        const nextValue = context.get("focusedValue").add({ weeks: 1 })
        setFocusedValue(params, nextValue)
      },

      focusNextPage(params) {
        const { context, computed, prop } = params
        const nextPage = getNextPage(
          context.get("focusedValue"),
          context.get("startValue"),
          computed("visibleDuration"),
          prop("locale"),
          prop("min"),
          prop("max"),
        )

        setAdjustedValue(params, nextPage)
      },

      focusPreviousPage(params) {
        const { context, computed, prop } = params
        const previousPage = getPreviousPage(
          context.get("focusedValue"),
          context.get("startValue"),
          computed("visibleDuration"),
          prop("locale"),
          prop("min"),
          prop("max"),
        )

        setAdjustedValue(params, previousPage)
      },

      focusSectionStart(params) {
        const { context } = params
        setFocusedValue(params, context.get("startValue").copy())
      },

      focusSectionEnd(params) {
        const { computed } = params
        setFocusedValue(params, computed("endValue").copy())
      },

      focusNextSection(params) {
        const { context, event, computed, prop } = params
        const nextSection = getNextSection(
          context.get("focusedValue"),
          context.get("startValue"),
          event.larger,
          computed("visibleDuration"),
          prop("locale"),
          prop("min"),
          prop("max"),
        )

        if (!nextSection) return
        setAdjustedValue(params, nextSection)
      },

      focusPreviousSection(params) {
        const { context, event, computed, prop } = params
        const previousSection = getPreviousSection(
          context.get("focusedValue"),
          context.get("startValue"),
          event.larger,
          computed("visibleDuration"),
          prop("locale"),
          prop("min"),
          prop("max"),
        )

        if (!previousSection) return
        setAdjustedValue(params, previousSection)
      },

      focusNextYear(params) {
        const { context } = params
        const nextValue = context.get("focusedValue").add({ years: 1 })
        setFocusedValue(params, nextValue)
      },

      focusPreviousYear(params) {
        const { context } = params
        const nextValue = context.get("focusedValue").subtract({ years: 1 })
        setFocusedValue(params, nextValue)
      },

      focusNextDecade(params) {
        const { context } = params
        const nextValue = context.get("focusedValue").add({ years: 10 })
        setFocusedValue(params, nextValue)
      },

      focusPreviousDecade(params) {
        const { context } = params
        const nextValue = context.get("focusedValue").subtract({ years: 10 })
        setFocusedValue(params, nextValue)
      },

      clearFocusedDate(params) {
        const { context, prop } = params
        const calendar = context.get("focusedValue").calendar
        setFocusedValue(params, getTodayDate(getTimeZone(prop), calendar))
      },

      focusPreviousMonthColumn(params) {
        const { context, event } = params
        const nextValue = context.get("focusedValue").subtract({ months: event.columns })
        setFocusedValue(params, nextValue)
      },

      focusNextMonthColumn(params) {
        const { context, event } = params
        const nextValue = context.get("focusedValue").add({ months: event.columns })
        setFocusedValue(params, nextValue)
      },

      focusPreviousYearColumn(params) {
        const { context, event } = params
        const nextValue = context.get("focusedValue").subtract({ years: event.columns })
        setFocusedValue(params, nextValue)
      },

      focusNextYearColumn(params) {
        const { context, event } = params
        const nextValue = context.get("focusedValue").add({ years: event.columns })
        setFocusedValue(params, nextValue)
      },

      focusFirstMonth(params) {
        const { context } = params
        const focused = context.get("focusedValue")
        const minMonth = focused.calendar.getMinimumMonthInYear?.(focused) ?? 1
        setFocusedValue(params, focused.set({ month: minMonth }))
      },

      focusLastMonth(params) {
        const { context } = params
        const focused = context.get("focusedValue")
        const maxMonth = focused.calendar.getMonthsInYear(focused)
        setFocusedValue(params, focused.set({ month: maxMonth }))
      },

      focusFirstYear(params) {
        const { context } = params
        const range = getDecadeRange(context.get("focusedValue").year)
        const nextValue = context.get("focusedValue").set({ year: range[0] })
        setFocusedValue(params, nextValue)
      },

      focusLastYear(params) {
        const { context } = params
        const range = getDecadeRange(context.get("focusedValue").year)
        const nextValue = context.get("focusedValue").set({ year: range[range.length - 1] })
        setFocusedValue(params, nextValue)
      },

      setActiveIndex({ context, event }) {
        context.set("activeIndex", event.index)
      },

      setActiveIndexToEnd({ context }) {
        context.set("activeIndex", 1)
      },

      setActiveIndexToStart({ context }) {
        context.set("activeIndex", 0)
      },

      resumeRangeSelection({ context, prop }) {
        if (prop("selectionMode") === "range" && context.get("value").length === 1) {
          context.set("activeIndex", 1)
        }
      },

      setInitialFocus({ scope, context, event, refs, prop }) {
        if (event.src === "input-click") return
        const initialFocusEl = prop("initialFocusEl")
        refs.get("cellFocusFrame").request(() => {
          const initialEl = typeof initialFocusEl === "function" ? initialFocusEl() : initialFocusEl
          if (initialEl === false) return
          const element = initialEl ?? dom.getFocusedCell(scope, context.get("view"))
          element?.focus({ preventScroll: true })
        }, scope.getWin())
      },

      focusActiveCell({ scope, context, event, refs }) {
        if (event.src === "input-click") return
        refs.get("cellFocusFrame").request(() => {
          const view = context.get("view")
          dom.getFocusedCell(scope, view)?.focus({ preventScroll: true })
        }, scope.getWin())
      },

      focusActiveCellIfNeeded({ scope, context, event, refs }) {
        if (!event.focus) return
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getContentEl(scope)]
        refs.get("cellFocusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const view = context.get("view")
          dom.getFocusedCell(scope, view)?.focus({ preventScroll: true })
        }, scope.getWin())
      },

      // While a range end is picked, the focused day previews it, unless it can't end the range
      previewFocusedDate({ context, prop }) {
        if (prop("selectionMode") !== "range" || context.get("activeIndex") !== 1) return
        const focusedValue = context.get("focusedValue")
        const canEnd = isAvailable([context.get("value")[0], focusedValue], prop)
        context.set("hoveredValue", canEnd ? focusedValue.copy() : null)
      },

      restoreFocusToTrigger({ scope, event, refs, prop }) {
        const finalFocusEl = prop("finalFocusEl")
        if (finalFocusEl === false) return
        const contentEl = dom.getContentEl(scope)
        const focusOptions = getReturnFocusOptions(event)
        refs.get("focusFrame").request(() => {
          // Keep focus that moved elsewhere (e.g. from `onValueChange`)
          if (isFocusOutside(scope.getActiveElement(), [contentEl])) return
          const element = finalFocusEl?.() ?? dom.getTriggerEl(scope)
          element?.focus(focusOptions)
        }, scope.getWin())
      },

      focusFirstInputElement({ scope, event, refs }) {
        if (event.focus === false) return
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getControlEl(scope), dom.getContentEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const [inputEl] = dom.getInputEls(scope)
          // if no input elements exist (trigger-only mode), focus the trigger instead
          const elementToFocus = inputEl ?? dom.getTriggerEl(scope)
          elementToFocus?.focus({ preventScroll: true })
        }, scope.getWin())
      },

      focusInputElement({ scope, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getControlEl(scope), dom.getContentEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.focusInputEl(scope)
        }, scope.getWin())
      },

      cancelFrames({ refs }) {
        refs.get("syncFrame").cancel()
        refs.get("focusFrame").cancel()
        refs.get("cellFocusFrame").cancel()
      },

      restoreFocusToInput({ scope, refs, prop }) {
        const finalFocusEl = prop("finalFocusEl")
        if (finalFocusEl === false) return
        const contentEl = dom.getContentEl(scope)
        refs.get("focusFrame").request(() => {
          // Keep focus that moved elsewhere (e.g. from `onValueChange`)
          if (isFocusOutside(scope.getActiveElement(), [contentEl])) return
          const element = finalFocusEl?.()
          if (element) element.focus({ preventScroll: true })
          else dom.focusInputEl(scope)
        }, scope.getWin())
      },

      syncMonthSelectElement({ scope, context }) {
        const monthSelectEl = dom.getMonthSelectEl(scope)
        setElementValue(monthSelectEl, context.get("startValue").month.toString())
      },

      syncYearSelectElement({ scope, context }) {
        const yearSelectEl = dom.getYearSelectEl(scope)
        setElementValue(yearSelectEl, context.get("startValue").year.toString())
      },

      setInputValue({ context, event }) {
        if (context.get("activeIndex") !== event.index) return
        context.set("inputValue", { index: event.index, value: event.value })
      },

      syncInputValue({ scope, context }) {
        const { index, value } = context.get("inputValue")
        queueMicrotask(() => {
          setElementValue(dom.getInputEls(scope)[index], value)
        })
      },

      // The browser knows about the error while typing. The user sees it once the text is committed.
      checkInputText(params) {
        const { context, event } = params
        const { index, value: text } = event
        const reason = text.trim() ? readTypedValue(params).reason : undefined
        setInputValidity(params, index, reason)
        if (context.get("inputErrors")[index]) setInputError(params, index, reason && { text, reason })
      },

      focusParsedDate(params) {
        setFocusedValue(params, parseInputText(params))
      },

      // The typed date, which a controlled value may not hold yet, or else where the calendar opens
      focusInputDate(params) {
        setFocusedValue(params, parseInputText(params) ?? getOpeningDate(params))
      },

      selectParsedDate(params) {
        const { context, event, prop } = params
        const { index } = event
        if (index == null) return

        const text = event.value.trim()
        // Nothing new was typed, or a controlled value refused the clear
        const unchanged = text === "" || text === getValueAsString(context.get("value"), prop)[index]
        const typed = unchanged ? undefined : readTypedValue(params)

        setInputValidity(params, index, typed?.reason)
        setInputError(params, index, typed?.reason && { text: event.value, reason: typed.reason })

        if (typed?.reason) {
          prop("onValueInvalid")?.({ index, text, reason: typed.reason })
          return
        }

        if (typed) context.set("value", typed.value)

        // always sync the input value, even if the selecteddate is not changed
        // e.g. selected value is 02/28/2024, and the input value changed to 02/28
        syncInputText(params, index)
      },

      resetView({ context }) {
        context.set("view", context.initial("view"))
      },

      setStartValue({ context, computed, prop }) {
        const focusedValue = context.get("focusedValue")

        const outside = isDateOutsideRange(focusedValue, context.get("startValue"), computed("endValue"))
        if (!outside) return

        const startValue = alignDate(focusedValue, "start", { months: prop("numOfMonths") }, prop("locale"))
        context.set("startValue", startValue)
      },

      invokeOnOpen({ prop, context, event }) {
        if (prop("inline")) return
        prop("onOpenChange")?.({ open: true, value: context.get("value"), reason: getOpenChangeReason(event) })
      },

      invokeOnClose({ prop, context, event, refs }) {
        if (prop("inline")) return
        refs.set("closeRequest", event)
        prop("onOpenChange")?.({ open: false, value: context.get("value"), reason: getOpenChangeReason(event) })
      },

      invokeOnVisibleRangeChange({ prop, context, computed }) {
        prop("onVisibleRangeChange")?.({
          view: context.get("view"),
          visibleRange: computed("visibleRange"),
        })
      },

      toggleVisibility({ event, send, prop, refs }) {
        const isOpen = !!prop("open")
        send({
          type: isOpen ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
          // Something else can happen before the owner closes, like new results
          previousEvent: isOpen ? event : (refs.get("closeRequest") ?? event),
        })
      },
    },
  },
})

function getOpenChangeReason(event: Params<DatePickerSchema>["event"]) {
  return event.src as OpenChangeReason | undefined
}

const normalizeValue = (ctx: Params<DatePickerSchema>, value: number | DateValue) => {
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

/**
 * Preserves time components from an existing date when setting a new date.
 * - If existing date is a ZonedDateTime, preserves both time and timezone
 * - If existing date is a CalendarDateTime, preserves time only
 * - If existing date has no time, returns the new date as-is
 */
const preserveTime = (existingDate: DateValue | undefined, newDate: DateValue): DateValue => {
  if (!existingDate || !("hour" in existingDate)) {
    return newDate
  }

  // Check if existing date is a ZonedDateTime (has timezone)
  const isZoned = "timeZone" in existingDate

  // Convert CalendarDate to appropriate type if needed
  let dateWithTime: DateValue = newDate
  if (!("hour" in newDate)) {
    if (isZoned) {
      // Convert to ZonedDateTime with same timezone as existing
      dateWithTime = toZoned(toCalendarDateTime(newDate), existingDate.timeZone)
    } else {
      // Convert to CalendarDateTime
      dateWithTime = toCalendarDateTime(newDate)
    }
  }

  // Copy time components from existing date to new date
  return dateWithTime.set({
    hour: existingDate.hour,
    minute: existingDate.minute,
    second: existingDate.second,
    millisecond: existingDate.millisecond,
  })
}

/** The calendar for the locale, when it isn't the Gregorian one */
function resolveCalendar(locale: string, createCalendar: DatePickerSchema["props"]["createCalendar"]) {
  if (!createCalendar) return undefined
  const id = new DateFormatter(locale).resolvedOptions().calendar as CalendarIdentifier
  return id === "gregory" || id === "iso8601" ? undefined : createCalendar(id)
}

function getInitialFocusedDate(prop: PropFn<DatePickerSchema>): DateValue {
  const date = prop("focusedValue") ?? prop("defaultFocusedValue") ?? prop("value")?.[0] ?? prop("defaultValue")?.[0]
  if (date) return constrainValue(date, prop("min"), prop("max"))

  const calendar = resolveCalendar(prop("locale"), prop("createCalendar"))
  return constrainValue(getTodayDate(getTimeZone(prop), calendar), prop("min"), prop("max"))
}

/** Where the calendar opens: the selected date, a typed one that can't be selected, the app's default, or today */
function getOpeningDate({ context, prop }: Params<DatePickerSchema>): DateValue {
  const selected = context.get("value").find(Boolean)
  if (selected) return selected

  const typed = context.get("inputErrors").find(Boolean)
  const typedDate = typed && parseText(typed.text, prop)
  if (typedDate) return typedDate

  return prop("defaultFocusedValue") ?? getTodayDate(getTimeZone(prop), context.get("focusedValue").calendar)
}

function setFocusedValue(ctx: Params<DatePickerSchema>, mixedValue: DateValue | number | undefined) {
  const { context, prop, computed } = ctx
  if (!mixedValue) return

  const value = normalizeValue(ctx, mixedValue)
  if (isDateEqual(context.get("focusedValue"), value)) return

  const adjustFn = getAdjustedDateFn(computed("visibleDuration"), prop("locale"), prop("min"), prop("max"))
  const adjustedValue = adjustFn({
    focusedDate: value,
    startDate: context.get("startValue"),
  })

  context.set("startValue", adjustedValue.startDate)
  context.set("focusedValue", adjustedValue.focusedDate)
}

function parseText(text: string, prop: PropFn<DatePickerSchema>): DateValue | undefined {
  const date = prop("parse")(text, { locale: prop("locale"), timeZone: getTimeZone(prop) })
  return date && isValidDate(date) ? date : undefined
}

function parseInputText({ event, prop }: Params<DatePickerSchema>): DateValue | undefined {
  if (event.index == null) return
  return parseText(event.value, prop)
}

type TypedValue = { value: DateValue[]; reason?: undefined } | { reason: ValueInvalidReason }

/** The value with the typed date in it, or why the date can't be selected */
function readTypedValue(params: Params<DatePickerSchema>): TypedValue {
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

function setInputError({ context }: Params<DatePickerSchema>, index: number, error: InputError | undefined) {
  const inputErrors = Array.from(context.get("inputErrors"))
  inputErrors[index] = error
  context.set("inputErrors", inputErrors)
}

/** Lets the browser block the submit, and say why */
function setInputValidity(params: Params<DatePickerSchema>, index: number, reason: ValueInvalidReason | undefined) {
  const { scope, refs } = params
  const inputEl = dom.getInputEls(scope)[index]
  if (!inputEl) return

  const messages = refs.get("validityMessages")
  if (reason) {
    messages[index] = getInvalidMessage(params.prop, reason)
    inputEl.setCustomValidity(messages[index])
  } else if (messages[index]) {
    clearCustomValidity(inputEl, messages[index])
    messages[index] = ""
  }
}

/** Sets a value that didn't come from the typed text, and drops text that couldn't be selected */
function setPickedValue({ context, event, action }: Params<DatePickerSchema>, value: DateValue[]) {
  context.set("value", value)
  // Emptying an input says nothing about the other one
  if (event.type === "INPUT.CHANGE" || !context.get("inputErrors").some(Boolean)) return
  context.set("inputErrors", [])
  action(["syncInputElement"])
}

/** Whether the owner set the value, rather than the picker asking for it */
function isOwnerValue({ context, refs }: Params<DatePickerSchema>) {
  const requestedValue = refs.get("requestedValue")
  return !requestedValue || !isDateArrayEqual(context.get("value"), requestedValue)
}

/** Shows the date the value holds, since a controlled value can refuse the typed one */
function syncInputText({ context, prop }: Params<DatePickerSchema>, index: number) {
  const valueAsString = getValueAsString(context.get("value"), prop)
  context.set("inputValue", { index, value: valueAsString[index] ?? "" })
}

function setAdjustedValue(ctx: Params<DatePickerSchema>, value: AdjustDateReturn) {
  const { context } = ctx
  context.set("startValue", value.startDate)
  const focusedValue = context.get("focusedValue")
  if (isDateEqual(focusedValue, value.focusedDate)) return
  context.set("focusedValue", value.focusedDate)
}

function getReturnFocusOptions(event: Record<string, any>): FocusOptions {
  const focusVisible = event.focusVisible ?? event.previousEvent?.focusVisible
  return focusVisible == null ? { preventScroll: true } : { preventScroll: true, focusVisible }
}

function isAvailable(values: Array<DateValue | null | undefined>, prop: PropFn<DatePickerSchema>) {
  // A month or year picker stores the 1st, which says nothing about the days
  if (prop("minView") !== "day") return true
  return isSelectionAvailable(values, {
    unavailable: prop("unavailable"),
    locale: prop("locale"),
    range: prop("selectionMode") === "range",
    allowUnavailableInRange: prop("allowUnavailableInRange"),
  })
}
