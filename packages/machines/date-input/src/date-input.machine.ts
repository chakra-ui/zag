import {
  DateFormatter,
  getLocalTimeZone,
  toCalendar,
  type Calendar,
  type CalendarIdentifier,
} from "@internationalized/date"
import { createMachine, memo, type Params } from "@zag-js/core"
import { mergeWithDefault } from "@zag-js/utils/object"
import { constrainSegments, getTodayDate, isDateEqual, toAsciiDigits } from "@zag-js/utils/date"
import { addDomEvent, AnimationFrame, contains, Microtask } from "@zag-js/dom-query"
import { dispatchInputValueEvent, trackFormControl } from "@zag-js/dom-query/form"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import * as dom from "./date-input.dom"
import type { DateInputSchema, DateSegment, DateValue, SegmentType } from "./date-input.types"
import {
  constrainValues,
  createFormatFn,
  getValueAsString,
  resolveHourCycleProp,
  resolvePlaceholderValue,
  toFormatterDate,
} from "./utils/formatting"
import {
  IncompleteDate,
  incompleteDateEqual,
  incompleteDateHash,
  initDisplayValues,
  resolvedHourCycle,
  syncDisplayValues,
} from "./utils/incomplete-date"
import { updateSegmentValue } from "./utils/input"
import { parsePastedDate } from "./utils/paste"
import { defaultTranslations, hashTranslations } from "./utils/placeholders"
import {
  getFormatterOptions,
  getSegmentLabel,
  getTypedDayText,
  shouldAddEra,
  processSegments,
  resolveAllSegments,
} from "./utils/segments"
import {
  goToNextSegment,
  getActiveDisplayValue,
  getActiveSegment,
  getGroupCount,
  goToPreviousSegment,
  setActiveSegment,
  setDisplayValue,
  setEnteredKeys,
  syncActiveSegmentIndex,
} from "./utils/validity"

export const machine = createMachine<DateInputSchema>({
  props({ props }) {
    const locale = props.locale || "en-US"
    const timeZone = props.timeZone || getLocalTimeZone()
    const selectionMode = props.selectionMode || "single"
    const granularity = props.granularity || "day"
    const maxGranularity = props.maxGranularity || "year"

    const calendar = resolveCalendar(locale, props.createCalendar)

    const toFieldDate = (date: DateValue) => (date ? toTargetCalendar(date, calendar) : date)
    const defaultValue = constrainValues(props.defaultValue?.map(toFieldDate), props.min, props.max) ?? []
    const value = constrainValues(props.value?.map(toFieldDate), props.min, props.max)

    const placeholderValue = resolvePlaceholderValue(props, timeZone, granularity, value, defaultValue, calendar)

    const hourCycle = resolveHourCycleProp(props.hourCycle)
    const shouldForceLeadingZeros = props.shouldForceLeadingZeros ?? false
    const digitStyle = shouldForceLeadingZeros ? "2-digit" : "numeric"

    const firstValue = value?.[0] ?? defaultValue?.[0] ?? placeholderValue
    const hasTimeZone = firstValue != null && "timeZone" in firstValue
    // A zoned value is shown in its own zone; `timeZone` only applies to values without one
    const formatterTimeZone = hasTimeZone ? firstValue.timeZone : timeZone
    const formatter =
      props.formatter ??
      new DateFormatter(
        locale,
        getFormatterOptions({
          granularity,
          maxGranularity,
          digitStyle,
          hourCycle,
          timeZone: formatterTimeZone,
          hasTimeZone,
          hideTimeZone: props.hideTimeZone,
        }),
      )
    const allSegments = props.allSegments ?? resolveAllSegments(formatter)

    return {
      locale,
      timeZone,
      selectionMode,
      format: createFormatFn(formatter),
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
      value,
      defaultValue,
      granularity,
      maxGranularity,
      shouldForceLeadingZeros,
      formatter,
      placeholderValue: typeof props.placeholderValue === "undefined" ? undefined : placeholderValue,
      defaultPlaceholderValue: placeholderValue,
      allSegments,
    }
  },

  initialState() {
    return "idle"
  },

  refs({ prop }) {
    return {
      syncedValue: prop("value") ?? prop("defaultValue") ?? [],
      announcer: null,
      segmentToAnnounce: null,
      focusSegmentFrame: AnimationFrame.create(),
      syncFrame: AnimationFrame.create(),
      submitMicrotask: Microtask.create(),
      eraBeforeTyping: null,
      composedText: "",
    }
  },

  exit: ["cancelFocusActiveSegment", "cancelSync", "cancelFormSubmit"],

  effects: ["setupLiveRegion", "trackFormControl", "trackVirtualBackspace"],

  context({ prop, bindable }) {
    const formatter = prop("formatter")
    const hourCycle = resolvedHourCycle(formatter)
    const placeholderValue = prop("defaultPlaceholderValue")
    const initialValue = prop("value") || prop("defaultValue")
    const groupCount = getGroupCount(prop("selectionMode"))

    return {
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        isEqual: isValueEqual,
        hash: (v) => v.map((date) => date?.toString() ?? "").join(","),
        onChange(value) {
          const valueAsString = getValueAsString(value, prop)
          prop("onValueChange")?.({ value, valueAsString })
        },
      })),
      fieldsetDisabled: bindable(() => ({
        defaultValue: false,
      })),
      activeIndex: bindable(() => ({
        defaultValue: 0,
        sync: true,
      })),
      activeSegmentType: bindable<SegmentType | null>(() => ({
        defaultValue: null,
      })),
      activeSegmentIndex: bindable(() => ({
        defaultValue: -1,
        sync: true,
      })),
      placeholderValue: bindable<DateValue>(() => ({
        defaultValue: prop("defaultPlaceholderValue"),
        isEqual: isDateEqual,
        hash: (v) => v.toString(),
        onChange(placeholderValue) {
          prop("onPlaceholderChange")?.({ value: prop("value") ?? [], valueAsString: [], placeholderValue })
        },
      })),
      displayValues: bindable<IncompleteDate[]>(() => ({
        defaultValue: initDisplayValues(
          initialValue,
          placeholderValue ?? getTodayDate(prop("timeZone")),
          hourCycle,
          groupCount,
        ),
        isEqual: (a, b) => b != null && a.length === b.length && a.every((d, i) => incompleteDateEqual(d, b[i]!)),
        hash: (v) => v.map(incompleteDateHash).join("||"),
      })),
      enteredKeys: bindable(() => ({
        defaultValue: "",
        sync: true,
      })),
    }
  },

  computed: {
    isInteractive: ({ prop, context }) => !prop("disabled") && !context.get("fieldsetDisabled") && !prop("readOnly"),
    groupCount: ({ prop }) => getGroupCount(prop("selectionMode")),
    valueAsString: ({ context, prop }) => getValueAsString(context.get("value"), prop),
    segments: memo(
      ({ context, prop }) => [
        context.hash("value"),
        prop("selectionMode"),
        context.hash("placeholderValue"),
        context.hash("displayValues"),
        prop("allSegments"),
        prop("timeZone"),
        hashTranslations(prop("translations"), prop("locale")),
        prop("granularity"),
        JSON.stringify(prop("formatter").resolvedOptions()),
        prop("locale"),
        context.get("activeSegmentType") === "era" ? context.get("activeIndex") : null,
      ],
      (_deps, { context, prop, computed }) => {
        const value = context.get("value")
        const placeholderValue = context.get("placeholderValue")
        const displayValues = context.get("displayValues")
        const allSegments = prop("allSegments")
        const translations = mergeWithDefault(defaultTranslations, prop("translations"))
        const granularity = prop("granularity")
        const formatter = prop("formatter")
        const locale = prop("locale")
        const allSegmentTypes = Object.keys(allSegments) as SegmentType[]

        return Array.from({ length: computed("groupCount") }, (_, i) => {
          const displayValue =
            displayValues[i] ?? new IncompleteDate(placeholderValue.calendar, resolvedHourCycle(formatter))
          // Use displayValues when complete so deferred edits stay in sync with segment text.
          const committedValue = value?.[i]
          const displayDate =
            committedValue && displayValue.isComplete(allSegmentTypes)
              ? displayValue.toValue(committedValue)
              : displayValue.toValue(placeholderValue)

          // Create the era formatter inline — no dedicated prop needed.
          const isEditingEra = context.get("activeSegmentType") === "era" && context.get("activeIndex") === i
          const showEra = shouldAddEra(displayValue, isEditingEra)
          const segmentFormatter = showEra
            ? new DateFormatter(locale, {
                ...(formatter.resolvedOptions() as Intl.DateTimeFormatOptions),
                era: "short",
              })
            : formatter

          return processSegments({
            dateValue: toFormatterDate(displayDate, segmentFormatter),
            displayValue: displayValue,
            formatter: segmentFormatter,
            locale,
            translations,
            granularity,
            typedDayText: getTypedDayText({ displayValue, displayDate, formatter: segmentFormatter }),
          })
        })
      },
    ),
  },

  watch({ track, context, prop, computed, action }) {
    track([() => context.hash("value")], () => {
      action(["syncDisplayValues", "syncHiddenInputs"])
    })

    track(
      [
        () =>
          computed("segments")
            .map((segments) => segments.length)
            .join(),
      ],
      () => {
        action(["syncActiveSegmentIndex", "refocusActiveSegment"])
      },
    )

    track([() => resolvedHourCycle(prop("formatter"))], () => {
      action(["syncDisplayValueHourCycle"])
    })

    track([() => context.get("activeSegmentIndex")], () => {
      action(["focusActiveSegment"])
    })

    track([() => prop("placeholderValue")?.toString()], () => {
      action(["syncPlaceholderProp"])
    })

    track([() => prop("defaultPlaceholderValue")?.toString()], () => {
      action(["syncDefaultPlaceholderValue"])
    })
  },

  on: {
    "VALUE.SET": {
      actions: ["setDateValue"],
    },
    "VALUE.CLEAR": {
      actions: ["clearDateValue", "clearDisplayValues", "clearEnteredKeys"],
    },
    "VALUE.RESET": {
      actions: ["setInitialValue", "resetDisplayValues", "clearEnteredKeys"],
    },
  },

  states: {
    idle: {
      on: {
        "SEGMENT.FOCUS": {
          target: "focused",
          actions: ["setActiveSegmentIndex", "invokeOnFocus"],
        },
      },
    },

    focused: {
      // A pending restore must not replace the date being edited
      entry: ["cancelSync"],
      exit: ["cancelFocusActiveSegment"],
      on: {
        "SEGMENT.FOCUS": [
          {
            // DOM focus catching up to an auto-advance must not discard keys already typed into it
            guard: "isActiveSegmentFocus",
            actions: ["setActiveSegmentIndex"],
          },
          {
            actions: ["setActiveSegmentIndex", "clearEnteredKeys"],
          },
        ],
        "SEGMENT.BLUR": {
          target: "idle",
          actions: [
            "confirmPlaceholder",
            "restoreRefusedValue",
            "clearEnteredKeys",
            "clearActiveSegmentType",
            "invokeOnBlur",
          ],
        },
        "SEGMENT.ENTER": {
          actions: ["confirmPlaceholder", "clearEnteredKeys", "requestFormSubmit"],
        },
        "SEGMENT.INPUT": {
          actions: ["setSegmentValue", "announceSegmentValue"],
        },
        "SEGMENT.ADJUST": {
          actions: ["invokeOnSegmentAdjust", "clearEnteredKeys", "announceSegmentValue"],
        },
        "SEGMENT.ARROW_LEFT": {
          actions: ["setPreviousActiveSegmentIndex", "clearEnteredKeys"],
        },
        "SEGMENT.ARROW_RIGHT": {
          actions: ["setNextActiveSegmentIndex", "clearEnteredKeys"],
        },
        "SEGMENT.BACKSPACE": [
          {
            guard: "isActiveSegmentPlaceholder",
            actions: ["setPreviousActiveSegmentIndex", "clearEnteredKeys"],
          },
          {
            actions: ["clearSegmentValue", "announceSegmentValue"],
          },
        ],
        "SEGMENT.HOME": {
          actions: ["setSegmentToLowestValue", "clearEnteredKeys", "announceSegmentValue"],
        },
        "SEGMENT.END": {
          actions: ["setSegmentToHighestValue", "clearEnteredKeys", "announceSegmentValue"],
        },
        "SEGMENT.PASTE": {
          actions: ["setPastedValue", "clearEnteredKeys"],
        },
      },
    },
  },

  implementations: {
    effects: {
      setupLiveRegion({ scope, refs }) {
        const liveRegion = createLiveRegion({
          level: "assertive",
          document: scope.getDoc(),
        })
        refs.set("announcer", liveRegion)
        return () => liveRegion.destroy()
      },

      trackFormControl({ context, scope, send }) {
        const inputEl = dom.getHiddenInputEl(scope, 0)
        return trackFormControl(inputEl, {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            send({ type: "VALUE.RESET" })
          },
        })
      },

      // Virtual keyboards don't name the key on `keydown`, and React has no native `beforeinput`
      trackVirtualBackspace({ scope, send }) {
        return addDomEvent(dom.getControlEl(scope), "beforeinput", (event) => {
          if (event.isComposing || !BACKSPACE_INPUT_TYPES.includes(event.inputType)) return
          event.preventDefault()
          send({ type: "SEGMENT.BACKSPACE" })
        })
      },
    },

    guards: {
      isActiveSegmentFocus: ({ context, event }) => {
        const sameGroup = event.dateIndex == null || event.dateIndex === context.get("activeIndex")
        return sameGroup && event.segmentType === context.get("activeSegmentType")
      },
      isActiveSegmentPlaceholder: (ctx) => {
        const hasEnteredKeys = ctx.context.get("enteredKeys") !== ""
        if (hasEnteredKeys) return false
        return getActiveSegment(ctx)?.isPlaceholder === true
      },
    },

    actions: {
      invokeOnFocus({ prop }) {
        prop("onFocusChange")?.({ focused: true })
      },

      invokeOnBlur({ prop }) {
        prop("onFocusChange")?.({ focused: false })
      },

      setActiveSegmentIndex(params) {
        const { context, event } = params
        setActiveSegment(params, event.dateIndex ?? context.get("activeIndex"), event.segmentType)
      },

      syncActiveSegmentIndex(params) {
        syncActiveSegmentIndex(params)
      },

      clearActiveSegmentType({ context }) {
        context.set("activeSegmentType", null)
      },

      refocusActiveSegment({ context, scope }) {
        if (context.get("activeSegmentType") == null) return
        dom.getSegmentEls(scope)[context.get("activeSegmentIndex")]?.focus({ preventScroll: true })
      },

      clearDisplayValues({ context, prop, computed }) {
        const hourCycle = resolvedHourCycle(prop("formatter"))
        const placeholderValue = context.get("placeholderValue")
        context.set(
          "displayValues",
          Array.from(
            { length: computed("groupCount") },
            () => new IncompleteDate(placeholderValue.calendar, hourCycle),
          ),
        )
      },

      clearEnteredKeys(params) {
        setEnteredKeys(params, "")
      },

      setPreviousActiveSegmentIndex(ctx) {
        goToPreviousSegment(ctx)
      },

      setNextActiveSegmentIndex(ctx) {
        goToNextSegment(ctx)
      },

      focusActiveSegment({ scope, context, refs }) {
        const getSegmentEl = () => dom.getSegmentEls(scope)[context.get("activeSegmentIndex")]
        // While typing in the field, focus now so the next key or Tab starts from the new segment
        const segmentEl = getSegmentEl()
        if (segmentEl && contains(dom.getControlEl(scope), scope.getActiveElement())) {
          refs.get("focusSegmentFrame").cancel()
          segmentEl.focus({ preventScroll: true })
          return
        }
        refs.get("focusSegmentFrame").request(() => getSegmentEl()?.focus({ preventScroll: true }))
      },

      cancelSync({ refs }) {
        refs.get("syncFrame").cancel()
      },

      requestFormSubmit({ scope, refs }) {
        // The hidden inputs take the confirmed date on the next render
        refs.get("submitMicrotask").request(() => {
          dom.getHiddenInputEl(scope, 0)?.form?.requestSubmit()
        })
      },

      cancelFormSubmit({ refs }) {
        refs.get("submitMicrotask").cancel()
      },

      cancelFocusActiveSegment({ refs }) {
        refs.get("focusSegmentFrame").cancel()
      },

      clearSegmentValue(params) {
        const { context, prop, event, refs } = params
        const index = context.get("activeIndex")
        const allSegments = prop("allSegments")
        const allSegmentTypes = Object.keys(allSegments) as SegmentType[]
        const placeholderValue = context.get("placeholderValue")

        const segment = getActiveSegment(params) ?? event.segment
        const type = segment.type as DateSegment["type"]

        let displayValue = getActiveDisplayValue(params)

        // dayPeriod: toggle AM/PM
        if (type === "dayPeriod") {
          setEnteredKeys(params, "")
          const cleared = displayValue.clear(type)
          setDisplayValue(params, index, cleared)
          if (cleared.isCleared(allSegmentTypes)) commitClear(params, index)
          return
        }

        // hour: when clearing in 12h mode, preserve AM/PM context via clear
        if (type === "hour") {
          const cleared = displayValue.clear(type)
          setDisplayValue(params, index, cleared)
          if (cleared.isCleared(allSegmentTypes)) commitClear(params, index)
          return
        }

        if (type === "era") {
          const era = refs.get("eraBeforeTyping")
          if (context.get("enteredKeys") !== "" && era != null) {
            setDisplayValue(params, index, displayValue.set(type, era, placeholderValue))
          }
          setEnteredKeys(params, "")
          return
        }

        const enteredKeys = context.get("enteredKeys")
        const textToUse = enteredKeys !== "" ? enteredKeys : segment.text
        const newValue = textToUse.slice(0, -1)

        if (newValue === "" || newValue === "0") {
          setEnteredKeys(params, "")
          const cleared = displayValue.clear(type)
          setDisplayValue(params, index, cleared)
          if (cleared.isCleared(allSegmentTypes)) commitClear(params, index)
        } else {
          setEnteredKeys(params, newValue)
          const number = Number(toAsciiDigits(newValue, prop("locale")))
          displayValue = displayValue.set(type, number, placeholderValue)
          setDisplayValue(params, index, displayValue)
        }
      },

      invokeOnSegmentAdjust(params) {
        const { context, prop, event } = params
        const { amount } = event
        // Prefer the active segment: focus moves in a raf, so ArrowUp/Down can land on the previous segment's element
        const segment = getActiveSegment(params) ?? event.segment
        const type = segment.type as DateSegment["type"]
        const index = context.get("activeIndex")
        const allSegments = prop("allSegments")
        const allSegmentTypes = Object.keys(allSegments) as SegmentType[]
        const placeholderValue = context.get("placeholderValue")
        const displaySegmentTypes = allSegmentTypes

        const displayValue = getActiveDisplayValue(params)
        const next = displayValue.cycle(type, amount, placeholderValue, displaySegmentTypes)
        setDisplayValue(params, index, next)

        if (next.isComplete(allSegmentTypes)) {
          commitValue(params, index, next)
        }
      },

      setSegmentValue(params) {
        const { event, context, refs } = params
        const { input } = event
        // Prefer the active segment: focus moves in a raf, so fast typing can land on the previous segment's element
        const segment = getActiveSegment(params) ?? event.segment
        // Capture the active group index BEFORE updateSegmentValue, which may advance to the next group
        const index = context.get("activeIndex")
        refs.set("segmentToAnnounce", { index, type: segment.type as SegmentType })
        const displayValue = updateSegmentValue(params, segment, input)
        // After the set, check if we should commit (using the original group, not the one we may have advanced to)
        const allSegmentTypes = Object.keys(params.prop("allSegments")) as SegmentType[]
        if (displayValue && displayValue.isComplete(allSegmentTypes) && context.get("enteredKeys") === "") {
          commitValue(params, index, displayValue)
        }
      },

      setSegmentToLowestValue(params) {
        const { event, context, prop } = params
        // Prefer the active segment: focus moves in a raf, so Home can land on the previous segment's element
        const segment = getActiveSegment(params) ?? event.segment
        const index = context.get("activeIndex")
        const allSegmentTypes = Object.keys(prop("allSegments")) as SegmentType[]
        const placeholderValue = context.get("placeholderValue")
        if (segment.minValue == null) return
        const displayValue = getActiveDisplayValue(params).set(
          segment.type as SegmentType,
          segment.minValue,
          placeholderValue,
        )
        setDisplayValue(params, index, displayValue)
        if (displayValue.isComplete(allSegmentTypes)) commitValue(params, index, displayValue)
      },

      setSegmentToHighestValue(params) {
        const { event, context, prop } = params
        // Prefer the active segment: focus moves in a raf, so End can land on the previous segment's element
        const segment = getActiveSegment(params) ?? event.segment
        const index = context.get("activeIndex")
        const allSegmentTypes = Object.keys(prop("allSegments")) as SegmentType[]
        const placeholderValue = context.get("placeholderValue")
        if (segment.maxValue == null) return
        const displayValue = getActiveDisplayValue(params).set(
          segment.type as SegmentType,
          segment.maxValue,
          placeholderValue,
        )
        setDisplayValue(params, index, displayValue)
        if (displayValue.isComplete(allSegmentTypes)) commitValue(params, index, displayValue)
      },

      setDateValue({ context, event, prop }) {
        if (!Array.isArray(event.value)) return
        context.set("value", constrainValues(event.value, prop("min"), prop("max"))!)
      },

      clearDateValue({ context }) {
        context.set("value", [])
      },

      setInitialValue({ context }) {
        context.set("value", context.initial("value") ?? [])
      },

      setPastedValue(params) {
        const { context, event, prop } = params
        const date = parsePastedDate({
          text: event.value,
          locale: prop("locale"),
          timeZone: prop("timeZone"),
          calendar: context.get("placeholderValue").calendar,
        })
        if (!date) return

        const index = context.get("activeIndex")
        const placeholderValue = context.get("placeholderValue")
        const { era, year, month, day } = toCalendar(
          constrainSegments(date, prop("min"), prop("max")),
          placeholderValue.calendar,
        )

        // The time stays as it is, filled or not
        const displayValue = getActiveDisplayValue(params)
          .set("year", year, placeholderValue)
          .set("era", era, placeholderValue)
          .set("month", month, placeholderValue)
          .set("day", day, placeholderValue)
        setDisplayValue(params, index, displayValue)

        const allSegmentTypes = Object.keys(prop("allSegments")) as SegmentType[]
        if (displayValue.isComplete(allSegmentTypes)) commitValue(params, index, displayValue)
      },

      syncHiddenInputs({ scope, computed }) {
        const valueAsString = computed("valueAsString")
        for (let index = 0; index < computed("groupCount"); index++) {
          const inputEl = dom.getHiddenInputEl(scope, index)
          dispatchInputValueEvent(inputEl, { value: valueAsString[index] ?? "" })
        }
      },

      syncDisplayValues({ context, prop, computed, refs }) {
        const value = context.get("value")
        const displayValues = syncDisplayValues({
          displayValues: context.get("displayValues"),
          value,
          syncedValue: refs.get("syncedValue"),
          placeholderValue: context.get("placeholderValue"),
          hourCycle: resolvedHourCycle(prop("formatter")),
          count: computed("groupCount"),
          segmentTypes: Object.keys(prop("allSegments")) as SegmentType[],
        })
        refs.set("syncedValue", value)
        context.set("displayValues", displayValues)
      },

      resetDisplayValues({ context, prop, computed }) {
        const value = context.get("value")
        const hourCycle = resolvedHourCycle(prop("formatter"))
        const placeholderValue = context.get("placeholderValue")
        context.set(
          "displayValues",
          initDisplayValues(value?.length ? value : undefined, placeholderValue, hourCycle, computed("groupCount")),
        )
      },

      syncDisplayValueHourCycle({ context, prop }) {
        const hourCycle = resolvedHourCycle(prop("formatter"))
        const dvs = context.get("displayValues")
        context.set(
          "displayValues",
          dvs.map((dv) => dv.withHourCycle(hourCycle)),
        )
      },

      syncDefaultPlaceholderValue({ prop, context }) {
        // Don't override an explicitly-provided placeholderValue prop
        if (prop("placeholderValue") != null) return
        const defaultPlaceholder = prop("defaultPlaceholderValue")
        if (!defaultPlaceholder) return
        // When granularity changes to a time-requiring value (e.g. "day" → "hour"),
        // defaultPlaceholderValue becomes a CalendarDateTime. Update the context
        // placeholder so that arrow-cycling on time segments initialises correctly.
        context.set("placeholderValue", defaultPlaceholder)
      },

      syncPlaceholderProp({ prop, context, computed }) {
        const propValue = prop("placeholderValue")
        if (propValue) {
          context.set("placeholderValue", propValue)
          const value = context.get("value")
          if (value?.length) {
            const hourCycle = resolvedHourCycle(prop("formatter"))
            context.set("displayValues", initDisplayValues(value, propValue, hourCycle, computed("groupCount")))
          }
        }
      },

      announceSegmentValue({ refs, computed, context, prop }) {
        const announcer = refs.get("announcer")
        if (!announcer) return

        const saved = refs.get("segmentToAnnounce")
        refs.set("segmentToAnnounce", null)
        const index = saved?.index ?? context.get("activeIndex")
        const type = saved?.type ?? context.get("activeSegmentType")
        const segment = computed("segments")[index]?.find((segment) => segment.type === type)

        if (!segment || segment.type === "literal") return

        const valueText = segment.isPlaceholder ? "Empty" : segment.text
        announcer.announce(`${getSegmentLabel(segment.type, prop("locale"), prop("translations"))}, ${valueText}`)
      },

      // On blur, if only dayPeriod is unfilled, auto-fill it and commit the value.
      // Also commit any complete display values that were deferred during partial typing.
      confirmPlaceholder({ context, prop, computed }) {
        const allSegments = prop("allSegments")
        const allSegmentTypes = Object.keys(allSegments) as SegmentType[]
        const dateCount = computed("groupCount")
        const placeholderValue = context.get("placeholderValue")
        let values = Array.from(context.get("value"))
        const displayValues = [...context.get("displayValues")]
        let shouldUpdateValue = false

        for (let i = 0; i < dateCount; i++) {
          const displayValue = displayValues[i]
          if (!displayValue) continue

          // If only dayPeriod is missing and all other segments are filled, auto-commit
          const allExceptDayPeriod = allSegmentTypes.filter((s) => s !== "dayPeriod")
          if (allSegments.dayPeriod && displayValue.isComplete(allExceptDayPeriod) && displayValue.dayPeriod == null) {
            const filled = displayValue.set(
              "dayPeriod",
              placeholderValue && "hour" in placeholderValue ? (placeholderValue.hour >= 12 ? 1 : 0) : 0,
              placeholderValue,
            )
            displayValues[i] = filled
            values[i] = filled.toValue(placeholderValue)
            shouldUpdateValue = true
          } else if (displayValue.isComplete(allSegmentTypes)) {
            // Commit complete display values that were deferred during partial typing
            values[i] = displayValue.toValue(placeholderValue)
            shouldUpdateValue = true
          }
        }

        const min = prop("min")
        const max = prop("max")
        if ((min || max) && values.length > 0) {
          values = constrainValues(values, min, max)!
          shouldUpdateValue = true
        }

        if (!shouldUpdateValue) return
        context.set("value", values)

        // Typing can leave a day its month doesn't have
        const hourCycle = resolvedHourCycle(prop("formatter"))
        context.set(
          "displayValues",
          displayValues.map((displayValue, index) =>
            values[index] && displayValue.isComplete(allSegmentTypes)
              ? new IncompleteDate(displayValue.calendar, hourCycle, values[index])
              : displayValue,
          ),
        )
      },

      // A controlled value can refuse the date: show the one the owner kept
      restoreRefusedValue({ action, context, prop, refs }) {
        refs.get("syncFrame").request(() => {
          const value = context.get("value")
          const placeholderValue = context.get("placeholderValue")
          const segmentTypes = Object.keys(prop("allSegments")) as SegmentType[]
          const refused = context.get("displayValues").some((displayValue, index) => {
            if (!displayValue.isComplete(segmentTypes)) return false
            return !isDateEqual(displayValue.toValue(placeholderValue), value[index])
          })
          if (refused) action(["resetDisplayValues"])
        })
      },
    },
  },
})

const BACKSPACE_INPUT_TYPES = ["deleteContentBackward", "deleteContentForward", "deleteWordBackward"]

type ActionParams = Params<DateInputSchema>

function isValueEqual(a: DateValue[], b: DateValue[] | undefined) {
  if (a?.length !== b?.length) return false
  return a.every((date, index) => isDateEqual(date, b![index]))
}

function commitValue(params: ActionParams, index: number, displayValue: IncompleteDate) {
  const { context } = params
  const placeholderValue = context.get("placeholderValue")
  const date = displayValue.toValue(placeholderValue)
  const values = Array.from(context.get("value"))
  values[index] = date
  context.set("value", values)
}

function commitClear(params: ActionParams, index: number) {
  const { context } = params
  const values = Array.from(context.get("value"))
  if (values[index] == null) return
  // Clearing the start date of a range leaves its place empty
  delete values[index]
  while (values.length > 0 && values[values.length - 1] == null) values.pop()
  context.set("value", values)
}

function toTargetCalendar(date: DateValue, calendar: Calendar | undefined): DateValue {
  if (!calendar) return date
  if (date.calendar.identifier === calendar.identifier) return date
  return toCalendar(date, calendar)
}

function resolveCalendar(
  locale: string,
  createCalendar: ((id: CalendarIdentifier) => Calendar) | undefined,
): Calendar | undefined {
  if (!createCalendar) return undefined
  const calendarId = new Intl.DateTimeFormat(locale).resolvedOptions().calendar as CalendarIdentifier
  if (calendarId === "gregory" || calendarId === "iso8601") return undefined
  return createCalendar(calendarId)
}
