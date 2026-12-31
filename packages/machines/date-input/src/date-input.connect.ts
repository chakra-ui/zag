import {
  ariaAttr,
  contains,
  dataAttr,
  getEventKey,
  getNativeEvent,
  isAndroid,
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
  SegmentProps,
  SegmentsProps,
  SegmentState,
} from "./date-input.types"
import { getLocaleSeparator, isValidCharacter } from "@zag-js/date-utils"
import { getSegmentLabel, isLabelSegment, PAGE_STEP } from "./utils/segments"
import { getGroupOffset } from "./utils/validity"

export function connect<T extends PropTypes>(service: DateInputService, normalize: NormalizeProps<T>): DateInputApi<T> {
  const { state, context, prop, send, computed, scope, refs } = service

  const disabled = Boolean(prop("disabled"))
  const readOnly = Boolean(prop("readOnly"))
  const isDateUnavailableFn = prop("isDateUnavailable")

  const value = context.get("value")
  const valueAsDate = value.filter((date) => date != null).map((date) => date.toDate(prop("timeZone")))

  const isDateUnavailable = isDateUnavailableFn
    ? value.some((date) => date != null && isDateUnavailableFn(date, prop("locale")))
    : false
  const invalid = prop("invalid") ?? isDateUnavailable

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
      readonly: !segment.isEditable || readOnly,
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
        dom.setSegmentText(dom.getSegmentElByType(scope, index, segment.type), segment.text)
      })
    })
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

    focus() {
      dom.getSegmentEls(scope)[0]?.focus()
    },
    setValue(values) {
      send({ type: "VALUE.SET", value: values })
    },
    clearValue() {
      send({ type: "VALUE.CLEAR" })
    },

    getSegments,

    getSegmentState,

    getRootProps() {
      return normalize.element({
        ...parts.root.attrs,
        dir: prop("dir"),
        id: dom.getRootId(scope),
        "data-disabled": dataAttr(disabled),
        "data-readonly": dataAttr(readOnly),
        "data-invalid": dataAttr(invalid),
      })
    },

    getLabelProps(props = {}) {
      const { index = 0 } = props
      return normalize.label({
        ...parts.label.attrs,
        id: dom.getLabelId(scope, index),
        dir: prop("dir"),
        htmlFor: dom.getHiddenInputId(scope, index),
        "data-disabled": dataAttr(disabled),
        "data-readonly": dataAttr(readOnly),
        "data-invalid": dataAttr(invalid),
        onClick() {
          if (disabled) return
          dom.getSegmentEls(scope)[0]?.focus()
        },
      })
    },

    getControlProps() {
      return normalize.element({
        ...parts.control.attrs,
        dir: prop("dir"),
        id: dom.getControlId(scope),
        "data-disabled": dataAttr(disabled),
        "data-readonly": dataAttr(readOnly),
        "data-invalid": dataAttr(invalid),
        "data-focus": dataAttr(focused),
      })
    },

    getSegmentGroupProps(props = {}) {
      const { index = 0 } = props
      const activeIndex = context.get("activeIndex")

      return normalize.element({
        ...parts.segmentGroup.attrs,
        id: dom.getSegmentGroupId(scope, index),
        dir: prop("dir"),
        role: "group",
        "aria-labelledby": dom.getLabelId(scope, index),
        "data-disabled": dataAttr(disabled),
        "data-readonly": dataAttr(readOnly),
        "data-invalid": dataAttr(invalid),
        "data-focus": dataAttr(focused && activeIndex === index),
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
          ...parts.segment.attrs,
          dir: prop("dir"),
          "aria-hidden": true,
          "data-type": segment.type,
          "data-readonly": "",
          "data-disabled": "",
        })
      }

      return normalize.element({
        ...parts.segment.attrs,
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
        "aria-readonly": ariaAttr(segmentState.readonly),
        "aria-disabled": ariaAttr(disabled),
        "data-value": segment.value,
        "data-type": segment.type,
        "data-readonly": dataAttr(segmentState.readonly),
        "data-disabled": dataAttr(disabled),
        "data-editable": dataAttr(segment.isEditable && !readOnly && !disabled),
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
          if (
            event.defaultPrevented ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey ||
            readOnly ||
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

          const exec = keyMap[getEventKey(event, { dir: prop("dir") })]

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
            // Android sends plain digits as compositions. Anything else can still be cancelled, so wait for the end.
            if (!isAndroid() || isLabelSegment(segment) || data == null) return
            const sent = refs.get("composedText")
            refs.set("composedText", data)
            if (data.length < sent.length) {
              send({ type: "SEGMENT.BACKSPACE", segment })
            } else if (data !== sent) {
              send({ type: "SEGMENT.INPUT", segment, input: data.startsWith(sent) ? data.slice(sent.length) : data })
            }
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
          const text = event.clipboardData?.getData("text/plain")?.trim()
          if (text) {
            send({ type: "SEGMENT.PASTE", value: text })
          }
        },
      })
    },

    getHiddenInputProps(props = {}) {
      const { index = 0, name } = props
      const value = context.get("value")
      const inputName = name || prop("name")

      return normalize.input({
        ...parts.hiddenInput.attrs,
        type: "hidden",
        id: dom.getHiddenInputId(scope, index),
        name: inputName ? (value.length > 1 ? `${inputName}[${index}]` : inputName) : undefined,
        form: prop("form"),
        required: prop("required"),
        disabled,
        readOnly,
        value: computed("valueAsString")[index] ?? "",
        style: visuallyHiddenStyle,
      })
    },
  }
}

const ALLOWED_INPUT_TYPES = ["deleteContentBackward", "deleteContentForward", "deleteByCut", "deleteByDrag"]
