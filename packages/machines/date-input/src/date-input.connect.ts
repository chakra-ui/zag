import {
  ariaAttr,
  contains,
  dataAttr,
  getEventKey,
  getNativeEvent,
  isComposingEvent,
  visuallyHiddenStyle,
} from "@zag-js/dom-query"
import type { EventKeyMap, NormalizeProps, PropTypes } from "@zag-js/types"
import { parts } from "./date-input.anatomy"
import * as dom from "./date-input.dom"
import type {
  DateInputApi,
  DateInputService,
  DateSegment,
  EditableSegmentType,
  FocusOptions,
  RootState,
  SegmentGroupProps,
  SegmentGroupState,
  SegmentProps,
  SegmentsProps,
  SegmentState,
} from "./date-input.types"
import { getLocaleSeparator, isValidCharacter, matchesDate } from "@zag-js/utils/date"
import { getSegmentLabel, isLabelSegment, PAGE_STEP } from "./utils/segments"
import { getGroupOffset } from "./utils/validity"

export function connect<T extends PropTypes>(service: DateInputService, normalize: NormalizeProps<T>): DateInputApi<T> {
  const { state, context, prop, send, computed, scope, refs } = service

  const disabled = Boolean(prop("disabled")) || context.get("fieldsetDisabled")
  const readOnly = Boolean(prop("readOnly"))

  const value = context.get("value")
  const valueAsDate = value.filter((date) => date != null).map((date) => date.toDate(prop("timeZone")))

  const hasUnavailableDate = value.some(
    (date) => date != null && matchesDate(date, prop("unavailable"), prop("locale")),
  )
  const invalid = prop("invalid") ?? hasUnavailableDate

  const focused = state.matches("focused")
  const locale = prop("locale")
  const separator = getLocaleSeparator(locale)

  function getSegmentState(props: SegmentProps): SegmentState {
    const { segment, index = 0 } = props
    const isEditable = !disabled && !readOnly && segment.isEditable
    const activeIndex = context.get("activeIndex")
    const isFocused = focused && activeIndex === index
    return {
      editable: isEditable,
      focused: isFocused,
      readOnly: !segment.isEditable || readOnly,
    }
  }

  function getSegments(props: SegmentsProps = {}): DateSegment[] {
    const { index = 0 } = props
    const allSegments = computed("segments")
    const segments = allSegments[index] ?? []
    const enteredKeys = context.get("enteredKeys")

    const activeIndex = context.get("activeIndex")
    const activeSegmentIndex = context.get("activeSegmentIndex")

    // Show entered keys as segment text while user is typing
    if (focused && enteredKeys && index === activeIndex && activeSegmentIndex >= 0) {
      const localActiveSegmentIndex = activeSegmentIndex - getGroupOffset(allSegments, index)
      return segments.map((segment, index) => {
        if (index !== localActiveSegmentIndex || isLabelSegment(segment)) return segment
        return { ...segment, text: enteredKeys, isPlaceholder: false }
      })
    }

    return segments
  }

  // Browsers write composed text into the segment even when `beforeinput` is prevented
  function restoreSegmentText() {
    computed("segments").forEach((_, index) => {
      getSegments({ index }).forEach((segment) => {
        if (segment.type === "literal") return
        dom.setSegmentText(dom.getSegmentEl(dom.getSegmentGroupEl(scope, index), segment.type), segment.text)
      })
    })
  }

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return { disabled, readOnly, invalid, focused }
  }

  function getSegmentGroupState(props: SegmentGroupProps = {}): SegmentGroupState {
    const { index = 0 } = props
    const activeIndex = context.get("activeIndex")
    return { ...getRootState(), focused: focused && activeIndex === index }
  }

  function isPartlyFilled(index: number) {
    const segments = (computed("segments")[index] ?? []).filter((segment) => segment.isEditable)
    return segments.some((segment) => segment.isPlaceholder) && segments.some((segment) => !segment.isPlaceholder)
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  function focus(options: FocusOptions = {}) {
    const { segment, index = 0 } = options
    const groupEl = dom.getSegmentGroupEl(scope, index)
    const segmentEl = segment ? dom.getSegmentEl(groupEl, segment) : dom.getFocusableSegmentEls(groupEl)[0]
    segmentEl?.focus()
  }

  return {
    focused,
    disabled,
    invalid,
    value,
    valueAsDate,
    valueAsString: computed("valueAsString"),
    placeholderValue: context.get("placeholderValue"),
    displayValues: context.get("displayValues"),

    focus,
    setValue(values) {
      send({ type: "VALUE.SET", value: values })
    },
    clearValue() {
      send({ type: "VALUE.CLEAR" })
    },

    getSegments,

    getSegmentState,

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(rootState.disabled),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-invalid": dataAttr(rootState.invalid),
        "data-focus": dataAttr(rootState.focused),
      })
    },

    getLabelProps(props = {}) {
      const { index = 0 } = props
      const rootState = getRootState()
      return normalize.label({
        ...parts.label.attrs(scope.id),
        id: dom.getLabelId(scope, index),
        dir: prop("dir"),
        htmlFor: dom.getHiddenInputId(scope, index),
        "data-disabled": dataAttr(rootState.disabled),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-invalid": dataAttr(rootState.invalid),
        onClick(event) {
          // Otherwise the browser also focuses the hidden input
          event.preventDefault()
          if (disabled) return
          focus({ index })
        },
      })
    },

    getControlProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.control.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(rootState.disabled),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-invalid": dataAttr(rootState.invalid),
        "data-focus": dataAttr(rootState.focused),
      })
    },

    getSegmentGroupState,
    getSegmentGroupProps(props = {}) {
      const { index = 0 } = props
      const segmentGroupState = getSegmentGroupState(props)

      return normalize.element({
        ...parts.segmentGroup.attrs(scope.id),
        id: dom.getSegmentGroupId(scope, index),
        "data-index": index,
        dir: prop("dir"),
        role: "group",
        "aria-labelledby": prop("field")?.labelId ?? dom.getLabelId(scope, index),
        "aria-describedby": prop("field")?.ariaDescribedby,
        "data-disabled": dataAttr(segmentGroupState.disabled),
        "data-readonly": dataAttr(segmentGroupState.readOnly),
        "data-invalid": dataAttr(segmentGroupState.invalid),
        "data-focus": dataAttr(segmentGroupState.focused),
        style: {
          unicodeBidi: "isolate",
        },
      })
    },

    getSegmentProps(props) {
      const { segment, index = 0 } = props
      const segmentState = getSegmentState(props)

      if (segment.type === "literal") {
        return normalize.element({
          ...parts.segment.attrs(scope.id),
          dir: prop("dir"),
          "aria-hidden": true,
          "data-type": segment.type,
          "data-readonly": "",
          "data-disabled": "",
        })
      }

      return normalize.element({
        ...parts.segment.attrs(scope.id),
        dir: prop("dir"),
        role: "spinbutton",
        tabIndex: disabled ? undefined : 0,
        autoComplete: "off",
        spellCheck: segmentState.editable ? "false" : undefined,
        autoCorrect: segmentState.editable ? "off" : undefined,
        contentEditable: segmentState.editable,
        suppressContentEditableWarning: segmentState.editable,
        inputMode:
          disabled || segment.type === "dayPeriod" || segment.type === "era" || !segmentState.editable
            ? undefined
            : "numeric",
        enterKeyHint: "next",
        "aria-label": getSegmentLabel(segment.type, prop("locale"), prop("translations")),
        "aria-valuenow": segment.isPlaceholder ? undefined : segment.value,
        "aria-valuetext": segment.isPlaceholder ? segment.placeholder : segment.text,
        "aria-valuemin": segment.minValue,
        "aria-valuemax": segment.maxValue,
        "aria-invalid": ariaAttr(invalid),
        "aria-readonly": ariaAttr(segmentState.readOnly),
        "aria-disabled": ariaAttr(disabled),
        "data-value": segment.value,
        "data-type": segment.type,
        "data-readonly": dataAttr(segmentState.readOnly),
        "data-disabled": dataAttr(disabled),
        "data-editable": dataAttr(segmentState.editable),
        "data-placeholder-shown": dataAttr(segment.isPlaceholder),
        style: {
          caretColor: "transparent",
        },
        onFocus(event) {
          const target = event.currentTarget as HTMLInputElement
          send({ type: "SEGMENT.FOCUS", dateIndex: index, segmentType: segment.type })

          // Collapse selection to start or Chrome won't fire input events
          const selection = target.ownerDocument?.getSelection?.()
          if (selection && target) {
            selection.collapse(target)
          }
        },
        onBlur(event) {
          const next = event.relatedTarget as Node | null
          const control = dom.getControlEl(scope)
          if (contains(control, next)) return
          // Blurred by the era going away, not by the user
          if (!disabled && !event.currentTarget.hasAttribute("tabindex")) return
          send({ type: "SEGMENT.BLUR", index: -1 })
        },
        onKeyDown(event) {
          // Like a native input, read-only or not
          if (event.key === "Enter" && !event.defaultPrevented && !isComposingEvent(event)) {
            event.preventDefault()
            send({ type: "SEGMENT.ENTER" })
            return
          }

          if (
            event.defaultPrevented ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey ||
            isComposingEvent(event)
          ) {
            return
          }

          const keyMap: EventKeyMap = {
            ArrowLeft() {
              send({ type: "SEGMENT.ARROW_LEFT" })
            },
            ArrowRight() {
              send({ type: "SEGMENT.ARROW_RIGHT" })
            },
            ArrowUp() {
              send({ type: "SEGMENT.ADJUST", segment, amount: 1 })
            },
            ArrowDown() {
              send({ type: "SEGMENT.ADJUST", segment, amount: -1 })
            },
            PageUp() {
              send({
                type: "SEGMENT.ADJUST",
                segment,
                amount: PAGE_STEP[segment.type] ?? 1,
              })
            },
            PageDown() {
              send({
                type: "SEGMENT.ADJUST",
                segment,
                amount: -(PAGE_STEP[segment.type] ?? 1),
              })
            },
            Backspace() {
              send({ type: "SEGMENT.BACKSPACE", segment })
            },
            Delete() {
              send({ type: "SEGMENT.BACKSPACE", segment })
            },
            Home() {
              send({ type: "SEGMENT.HOME", segment })
            },
            End() {
              send({ type: "SEGMENT.END", segment })
            },
          }

          const key = getEventKey(event, { dir: prop("dir") })
          if (readOnly && key !== "ArrowLeft" && key !== "ArrowRight") return

          const exec = keyMap[key]

          if (exec) {
            exec(event)
            event.preventDefault()
            event.stopPropagation()
          }
        },
        onPointerDown(event) {
          event.stopPropagation()
        },
        onMouseDown(event) {
          event.stopPropagation()
        },
        onBeforeInput(event) {
          const { data, inputType, type } = getNativeEvent(event)

          // React also builds this event from `compositionend`, handled below
          if (type === "compositionend") return

          if (ALLOWED_INPUT_TYPES.includes(inputType)) {
            event.preventDefault()
            return
          }

          if (inputType === "insertFromPaste") {
            event.preventDefault()
            return
          }

          if (inputType === "insertCompositionText") {
            event.preventDefault()
            // It can still be cancelled, so wait for `compositionend`
            return
          }

          // For dayPeriod and era segments, accept letter input (a/p for AM/PM, etc.)
          if (data && (isLabelSegment(segment) || isValidCharacter(data, separator, locale))) {
            event.preventDefault()
            refs.set("composedText", data)
            send({ type: "SEGMENT.INPUT", segment, input: data })
          } else {
            event.preventDefault()
          }
        },
        onCompositionStart() {
          refs.set("composedText", "")
        },
        onCompositionEnd(event) {
          restoreSegmentText()
          const { data } = getNativeEvent(event)
          if (data && data !== refs.get("composedText")) send({ type: "SEGMENT.INPUT", segment, input: data })
        },
        onPaste(event) {
          event.preventDefault()
          if (readOnly) return
          const text = event.clipboardData?.getData("text/plain")?.trim()
          if (text) {
            send({ type: "SEGMENT.PASTE", value: text })
          }
        },
      })
    },

    getHiddenInputProps(props = {}) {
      const { index = 0, name } = props
      const inputName = name || prop("name")
      const partlyFilled = isPartlyFilled(index)

      return normalize.input({
        ...parts.hiddenInput.attrs(scope.id),
        type: "text",
        id: dom.getHiddenInputId(scope, index),
        "data-index": index,
        name: inputName,
        form: prop("form"),
        // Like a native date input, a partly filled date blocks the submit. `required` covers an empty value,
        // `pattern` the last full date
        required: prop("required") || partlyFilled,
        pattern: partlyFilled ? NEVER_MATCHES : ALWAYS_MATCHES,
        disabled,
        readOnly,
        defaultValue: computed("valueAsString")[index] ?? "",
        "aria-hidden": true,
        tabIndex: -1,
        style: visuallyHiddenStyle,
        onFocus() {
          const segment = partlyFilled ? getSegments({ index }).find((segment) => segment.isPlaceholder) : undefined
          focus({ index, segment: segment?.type as EditableSegmentType | undefined })
        },
      })
    },
  }
}

const NEVER_MATCHES = "(?!)"
// Preact leaves `pattern=""` behind when it goes away, which matches only an empty value
const ALWAYS_MATCHES = ".*"

const ALLOWED_INPUT_TYPES = ["deleteContentBackward", "deleteContentForward", "deleteByCut", "deleteByDrag"]
