import type { Service } from "@zag-js/core"
import {
  ariaAttr,
  dataAttr,
  getEventKey,
  getNativeEvent,
  isAndroid,
  isComposingEvent,
  isModifierKey,
  isOwnedBy,
  visuallyHiddenStyle,
} from "@zag-js/dom-query"
import { getBeforeInputValue } from "@zag-js/dom-query/caret"
import type { EventKeyMap, NormalizeProps, PropTypes, Required } from "@zag-js/types"
import { mergeWithDefault } from "@zag-js/utils/object"
import { invariant } from "@zag-js/utils/guard"
import { parts } from "./pin-input.anatomy"
import * as dom from "./pin-input.dom"
import type {
  InputProps,
  InputState,
  IntlTranslations,
  PinInputApi,
  PinInputSchema,
  RootState,
  ValueInvalidReason,
} from "./pin-input.types"
import { filterValue, getPattern, isValidValue } from "./pin-input.utils"

const defaultTranslations: Required<IntlTranslations> = {
  inputLabel: (index, length) => `pin code ${index + 1} of ${length}`,
}

export function connect<T extends PropTypes>(
  service: Service<PinInputSchema>,
  normalize: NormalizeProps<T>,
): PinInputApi<T> {
  const { send, context, computed, prop, scope } = service

  const complete = computed("isValueComplete")
  const disabled = !!prop("disabled") || context.get("fieldsetDisabled")
  const readOnly = !!prop("readOnly")
  const invalid = !!prop("invalid")
  const required = !!prop("required")
  const translations = mergeWithDefault(defaultTranslations, prop("translations"))
  const focusedIndex = context.get("focusedIndex")

  const valueLength = computed("valueLength")
  const tabbableIndex = focusedIndex !== -1 ? focusedIndex : Math.min(computed("filledLength"), valueLength - 1)

  function focus() {
    dom.getFirstInputEl(scope)?.focus()
  }

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return {
      invalid,
      disabled,
      complete,
      readOnly,
      required,
      filled: computed("filledLength") > 0,
      focused: focusedIndex !== -1,
    }
  }

  function getInputState(props: InputProps): InputState {
    const { index } = props
    const valueLength = computed("valueLength")
    const tabbableIndex = focusedIndex !== -1 ? focusedIndex : Math.min(computed("filledLength"), valueLength - 1)
    return {
      ...getRootState(),
      filled: computed("slotValues")[index] !== "",
      focused: focusedIndex === index,
      tabbable: index === tabbableIndex,
    }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    focus,
    count: prop("count")!,
    items: Array.from({ length: prop("count")! }).map((_, i) => i),
    value: context.get("value"),
    valueAsString: computed("valueAsString"),
    complete: complete,
    setValue(value) {
      if (!Array.isArray(value)) {
        invariant("[pin-input/setValue] value must be an array")
      }
      send({ type: "VALUE.SET", value, src: "script" })
    },
    clearValue() {
      send({ type: "VALUE.CLEAR", src: "script" })
    },

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        dir: prop("dir"),
        ...parts.root.attrs(scope.id),
        "data-invalid": dataAttr(rootState.invalid),
        "data-disabled": dataAttr(rootState.disabled),
        "data-complete": dataAttr(rootState.complete),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-filled": dataAttr(rootState.filled),
        "data-focus": dataAttr(rootState.focused),
      })
    },

    getLabelProps() {
      const rootState = getRootState()
      return normalize.label({
        ...parts.label.attrs(scope.id),
        dir: prop("dir"),
        htmlFor: dom.getHiddenInputId(scope),
        id: dom.getLabelId(scope),
        "data-invalid": dataAttr(rootState.invalid),
        "data-disabled": dataAttr(rootState.disabled),
        "data-complete": dataAttr(rootState.complete),
        "data-required": dataAttr(rootState.required),
        "data-readonly": dataAttr(rootState.readOnly),
        onClick(event) {
          event.preventDefault()
          focus()
        },
      })
    },

    getHiddenInputProps() {
      return normalize.input({
        ...parts.hiddenInput.attrs(scope.id),
        "aria-hidden": true,
        type: "text",
        tabIndex: -1,
        id: dom.getHiddenInputId(scope),
        readOnly,
        disabled,
        required,
        name: prop("name"),
        form: prop("form"),
        style: visuallyHiddenStyle,
        minLength: valueLength,
        maxLength: valueLength,
        // `minLength` is skipped for script-set values, so `pattern` enforces completeness
        pattern: getPattern(valueLength, prop("validationType"), prop("pattern")),
        defaultValue: computed("valueAsString"),
        onFocus() {
          // Native validation may focus this input; hand it to a visible slot
          dom.getInputElAtIndex(scope, tabbableIndex)?.focus()
        },
      })
    },

    getControlProps() {
      return normalize.element({
        ...parts.control.attrs(scope.id),
        dir: prop("dir"),
        role: "group",
        "aria-labelledby": prop("field")?.labelId ?? dom.getLabelId(scope),
        "aria-describedby": prop("field")?.ariaDescribedby,
      })
    },

    getInputState,
    getInputProps(props) {
      const { index } = props
      const inputState = getInputState(props)
      const inputType = prop("validationType") === "numeric" ? "tel" : "text"
      return normalize.input({
        ...parts.input.attrs(scope.id),
        dir: prop("dir"),
        disabled: inputState.disabled,
        tabIndex: inputState.tabbable ? 0 : -1,
        "data-disabled": dataAttr(inputState.disabled),
        "data-complete": dataAttr(inputState.complete),
        "data-filled": dataAttr(inputState.filled),
        id: dom.getInputId(scope, index.toString()),
        "data-index": index,
        "aria-label": translations?.inputLabel?.(index, computed("valueLength")),
        inputMode: prop("inputMode") ?? (prop("otp") || prop("validationType") === "numeric" ? "numeric" : "text"),
        "aria-invalid": ariaAttr(inputState.invalid),
        "data-invalid": dataAttr(inputState.invalid),
        enterKeyHint: index === valueLength - 1 ? "done" : "next",
        type: prop("mask") ? "password" : inputType,
        defaultValue: computed("slotValues")[index] || "",
        readOnly: inputState.readOnly,
        required: inputState.required,
        autoCapitalize: "none",
        autoComplete: prop("otp") && index === 0 ? "one-time-code" : "off",
        onPaste(event) {
          event.preventDefault()
          if (readOnly) return
          const pastedValue = event.clipboardData?.getData("text/plain")
          if (pastedValue) pasteValue(service, pastedValue, "paste")
        },
        onBeforeInput(event) {
          try {
            const evt = getNativeEvent(event)
            if (evt.inputType?.startsWith("delete") || (evt.isComposing && !isAndroid())) return

            const rawValue = getBeforeInputValue(event)
            const value = normalizeText(service, rawValue)
            const isValid = isValidValue(value, prop("validationType"), prop("pattern"))
            if (!isValid) {
              send({ type: "VALUE.INVALID", value: rawValue, src: "input-change" })
              event.preventDefault()
            }

            // Select existing text so new input replaces it
            // This is needed because maxlength="1" would otherwise prevent new chars
            if (value.length > 1) {
              event.currentTarget.setSelectionRange(0, 1, "forward")
            }
          } catch {
            // noop
          }
        },
        onChange(event) {
          const evt = getNativeEvent(event)
          const { value } = event.currentTarget

          if (evt.isComposing && !isAndroid()) return

          // Skip if this was a paste - already handled by onPaste
          if (evt.inputType === "insertFromPaste") {
            event.currentTarget.value = value[0] || ""
            return
          }

          const slotValue = computed("slotValues")[index] || ""
          if (isMultiCharInsert(value, slotValue)) {
            event.currentTarget.value = slotValue
            // `value` also has the slot's old character when it wasn't selected
            pasteValue(service, evt.data ?? value, "input-change")
            return
          }

          if (evt.inputType === "deleteContentBackward") {
            send({ type: "INPUT.BACKSPACE", src: "backspace-key" })
            return
          }
          if (evt.inputType === "deleteByCut") {
            send({ type: "INPUT.DELETE", src: "delete-key" })
            return
          }
          const nextValue = normalizeText(service, value)
          if (nextValue === slotValue) return

          send({ type: "INPUT.CHANGE", value: nextValue, index, src: "input-change" })
        },
        onCompositionEnd(event) {
          const slotValue = computed("slotValues")[index] || ""
          const data = event.data && normalizeText(service, event.data)
          const value = normalizeText(service, event.currentTarget.value)
          if (!data || value === slotValue) return
          if (!isValidValue(data, prop("validationType"), prop("pattern"))) {
            event.currentTarget.value = slotValue
            send({ type: "VALUE.INVALID", value: event.data, src: "input-change" })
            return
          }
          send({ type: "INPUT.CHANGE", value, index, src: "input-change" })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return

          if (isComposingEvent(event)) return

          const key = getEventKey(event, { dir: prop("dir"), orientation: "horizontal" })

          // Ctrl/Cmd + Arrow jumps to the first or last input
          if ((event.ctrlKey || event.metaKey) && !event.altKey && (key === "ArrowLeft" || key === "ArrowRight")) {
            event.preventDefault()
            send({ type: key === "ArrowLeft" ? "INPUT.FOCUS_FIRST" : "INPUT.FOCUS_LAST" })
            return
          }

          if (key === "Backspace" && (event.metaKey || event.ctrlKey || event.altKey)) {
            event.preventDefault()
            if (!readOnly) send({ type: "INPUT.DELETE_TO_START", src: "backspace-key" })
            return
          }

          if (isModifierKey(event)) return

          // Same key already in slot: advance focus without changing value
          if (event.key.length === 1 && computed("focusedValue") === event.key) {
            event.preventDefault()
            send({ type: "INPUT.ADVANCE" })
            return
          }

          const keyMap: EventKeyMap = {
            Backspace() {
              if (!readOnly) send({ type: "INPUT.BACKSPACE", src: "backspace-key" })
            },
            Delete() {
              if (!readOnly) send({ type: "INPUT.DELETE", src: "delete-key" })
            },
            ArrowLeft() {
              send({ type: "INPUT.FOCUS_PREVIOUS" })
            },
            ArrowRight() {
              send({ type: "INPUT.FOCUS_NEXT" })
            },
            Enter() {
              send({ type: "INPUT.ENTER" })
            },
            Home() {
              send({ type: "INPUT.FOCUS_FIRST" })
            },
            End() {
              send({ type: "INPUT.FOCUS_LAST" })
            },
            ArrowUp() {
              send({ type: "INPUT.FOCUS_FIRST" })
            },
            ArrowDown() {
              send({ type: "INPUT.FOCUS_LAST" })
            },
          }

          const exec = keyMap[key]

          if (exec) {
            exec(event)
            event.preventDefault()
          }
        },
        onFocus() {
          send({ type: "INPUT.FOCUS", index })
        },
        onBlur(event) {
          const target = event.relatedTarget as HTMLElement
          if (isOwnedBy(target, dom.getRootId(scope))) return
          send({ type: "INPUT.BLUR", index })
        },
      })
    },
  }
}

function normalizeText(service: Service<PinInputSchema>, text: string) {
  const normalizeValue = service.prop("normalizeValue")
  return normalizeValue ? normalizeValue(text) : text
}

function pasteValue(service: Service<PinInputSchema>, text: string, reason: ValueInvalidReason) {
  const { prop, send } = service
  const { value, rejected } = filterValue(normalizeText(service, text), prop("validationType"), prop("pattern"))
  if (rejected) send({ type: "VALUE.INVALID", value: text, src: reason })
  if (value) send({ type: "INPUT.PASTE", value, src: reason })
}

function isMultiCharInsert(value: string, slotValue: string) {
  const chars = Array.from(value)
  if (chars.length < 2) return false
  return chars.length > 2 || !slotValue || !chars.includes(slotValue)
}
