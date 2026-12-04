import { setup } from "@zag-js/core"
import { AnimationFrame } from "@zag-js/dom-query"
import { dispatchInputValueEvent, trackFormControl } from "@zag-js/dom-query/form"
import { isEqual } from "@zag-js/utils/object"
import { ensureProps, warn } from "@zag-js/utils/guard"
import { setValueAtIndex } from "@zag-js/utils/number"
import * as dom from "./pin-input.dom"
import type { PinInputSchema, ValueChangeReason } from "./pin-input.types"

const { choose, createMachine } = setup<PinInputSchema>()

export const machine = createMachine({
  props({ props }) {
    ensureProps(props, ["count"], "pin-input")
    return {
      placeholder: "○",
      otp: false,
      type: "numeric",
      defaultValue: fill([], props.count!),
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable, getEvent, getRefs }) {
    return {
      value: bindable<string[]>(() => ({
        value: prop("value") ? fill(prop("value")!, prop("count")) : undefined,
        defaultValue: fill(prop("defaultValue") ?? [], prop("count")),
        isEqual,
        onChange(value) {
          const reason = getRefs().get("pasting") ? "paste" : (getEvent().src as ValueChangeReason | undefined)
          prop("onValueChange")?.({ value, valueAsString: value.join(""), reason })
        },
      })),
      focusedIndex: bindable(() => ({
        sync: true,
        defaultValue: -1,
      })),
      fieldsetDisabled: bindable<boolean>(() => ({ defaultValue: false })),
    }
  },

  refs() {
    return {
      pasting: false,
      pasteFrame: AnimationFrame.create(),
      pasteFocusFrame: AnimationFrame.create(),
      selectFrame: AnimationFrame.create(),
    }
  },

  computed: {
    _value: ({ context, prop }) => fill(context.get("value"), prop("count")),
    valueLength: ({ computed }) => computed("_value").length,
    filledValueLength: ({ computed }) => computed("_value").filter((v) => v?.trim() !== "").length,
    isValueComplete: ({ computed }) => computed("valueLength") === computed("filledValueLength"),
    valueAsString: ({ computed }) => computed("_value").join(""),
    focusedValue: ({ computed, context }) => computed("_value")[context.get("focusedIndex")] || "",
  },

  entry: choose([
    {
      guard: "autoFocus",
      actions: ["warnOnCountMismatch", "setFocusIndexToFirst"],
    },
    { actions: ["warnOnCountMismatch"] },
  ]),

  exit: ["cancelFrames"],

  effects: ["trackFormControl"],

  watch({ action, track, context, computed }) {
    track([() => context.get("focusedIndex")], () => {
      action(["focusInput", "selectInput"])
    })
    track([() => context.get("value").join(",")], () => {
      action(["syncInputElements", "dispatchInputEvent", "clampFocusedIndex"])
    })
    track([() => computed("isValueComplete")], () => {
      action(["invokeOnComplete", "autoSubmitIfNeeded"])
    })
  },

  on: {
    "VALUE.SET": [
      {
        guard: "hasIndex",
        actions: ["setValueAtIndex"],
      },
      { actions: ["setValue"] },
    ],
    "VALUE.CLEAR": {
      actions: ["clearValue", "setFocusIndexToFirst"],
    },
    "VALUE.COMPLETE": {
      actions: ["invokeOnComplete", "autoSubmitIfNeeded"],
    },
  },

  states: {
    idle: {
      on: {
        "INPUT.FOCUS": {
          target: "focused",
          actions: ["setFocusedIndex"],
        },
      },
    },
    focused: {
      exit: ["cancelPasteFocus"],
      on: {
        "INPUT.CHANGE": {
          actions: ["setFocusedValue", "syncInputValue", "advanceFocusedIndex"],
        },
        "INPUT.ADVANCE": {
          actions: ["advanceFocusedIndex"],
        },

        "INPUT.PASTE": {
          actions: ["setPastedValue", "setPastedFocusIndex"],
        },
        "INPUT.FOCUS": {
          actions: ["setFocusedIndex", "focusInput"],
        },
        "INPUT.BLUR": {
          target: "idle",
          actions: ["clearFocusedIndex"],
        },
        "INPUT.DELETE": {
          guard: "hasValue",
          actions: ["clearFocusedValue"],
        },
        "INPUT.DELETE_TO_START": {
          actions: ["clearValueToFocusedIndex", "setFocusIndexToFirst"],
        },
        "INPUT.ARROW_LEFT": {
          actions: ["setPrevFocusedIndex"],
        },
        "INPUT.ARROW_RIGHT": {
          actions: ["setNextFocusedIndex"],
        },
        "INPUT.HOME": {
          actions: ["setFocusIndexToFirst"],
        },
        "INPUT.END": {
          actions: ["setFocusIndexToLast"],
        },
        "INPUT.BACKSPACE": [
          {
            guard: "hasValue",
            actions: ["clearFocusedValue", "setPrevFocusedIndex"],
          },
          {
            actions: ["setPrevFocusedIndex", "clearFocusedValue"],
          },
        ],
        "INPUT.ENTER": {
          actions: ["requestFormSubmit"],
        },
        "VALUE.INVALID": {
          actions: ["invokeOnInvalid"],
        },
      },
    },
  },

  implementations: {
    guards: {
      autoFocus: ({ prop }) => !!prop("autoFocus"),
      hasValue: ({ context, computed }) => computed("_value")[context.get("focusedIndex")] !== "",
      hasIndex: ({ event }) => event.index !== undefined,
    },

    effects: {
      trackFormControl({ context, scope }) {
        return trackFormControl(dom.getHiddenInputEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            context.set("value", context.initial("value"))
          },
        })
      },
    },

    actions: {
      dispatchInputEvent({ computed, scope }) {
        const inputEl = dom.getHiddenInputEl(scope)
        dispatchInputValueEvent(inputEl, { value: computed("valueAsString") })
      },
      warnOnCountMismatch({ scope, prop }) {
        const inputEls = dom.getInputEls(scope)
        const count = prop("count")
        warn(
          inputEls.length > 0 && inputEls.length !== count,
          `[zag-js/pin-input] \`count\` is ${count} but ${inputEls.length} inputs were rendered`,
        )
      },
      focusInput({ context, scope }) {
        const focusedIndex = context.get("focusedIndex")
        if (focusedIndex === -1) return
        queueMicrotask(() => {
          dom.getInputElAtIndex(scope, focusedIndex)?.focus({ preventScroll: true })
        })
      },
      selectInput({ context, refs, scope }) {
        const focusedIndex = context.get("focusedIndex")
        if (focusedIndex === -1) return
        refs.get("selectFrame").request(() => {
          const inputEl = dom.getInputElAtIndex(scope, focusedIndex)
          if (scope.isActiveElement(inputEl)) inputEl?.select()
        })
      },
      invokeOnComplete({ computed, prop }) {
        if (!computed("isValueComplete")) return
        prop("onValueComplete")?.({
          value: computed("_value"),
          valueAsString: computed("valueAsString"),
        })
      },
      invokeOnInvalid({ context, event, prop }) {
        prop("onValueInvalid")?.({
          value: event.value,
          index: context.get("focusedIndex"),
        })
      },
      clearFocusedIndex({ context }) {
        context.set("focusedIndex", -1)
      },
      setFocusedIndex({ context, event, computed }) {
        const maxIndex = Math.min(computed("filledValueLength"), computed("valueLength") - 1)
        context.set("focusedIndex", Math.min(event.index, maxIndex))
      },
      setValue({ context, event, prop }) {
        const value = fill(event.value, prop("count"))
        context.set("value", value)
      },
      setFocusedValue({ context, event, computed, flush }) {
        const focusedValue = computed("focusedValue")
        const focusedIndex = context.get("focusedIndex")
        const value = getNextValue(focusedValue, event.value)
        flush(() => {
          context.set("value", setValueAtIndex(computed("_value"), focusedIndex, value))
        })
      },
      syncInputValue({ context, event, scope }) {
        const value = context.get("value")
        const inputEl = dom.getInputElAtIndex(scope, event.index)
        dom.setInputValue(inputEl, value[event.index])
      },
      syncInputElements({ context, scope }) {
        const inputEls = dom.getInputEls(scope)
        const value = context.get("value")
        inputEls.forEach((inputEl, index) => {
          dom.setInputValue(inputEl, value[index])
        })
      },
      setPastedValue({ context, event, computed, flush, refs, send }) {
        const startIndex = getPasteStartIndex(
          event.value,
          context.get("focusedIndex"),
          computed("filledValueLength"),
          computed("valueLength"),
        )
        refs.get("pasteFrame").request(() => {
          const value = [...computed("_value")]
          const chars = Array.from<string>(event.value).slice(0, value.length - startIndex)
          value.splice(startIndex, chars.length, ...chars)
          const wasComplete = computed("isValueComplete")
          refs.set("pasting", true)
          flush(() => {
            context.set("value", value)
          })
          refs.set("pasting", false)
          if (wasComplete && computed("isValueComplete")) send({ type: "VALUE.COMPLETE" })
        })
      },
      setValueAtIndex({ context, event, computed }) {
        const nextValue = getNextValue(computed("focusedValue"), event.value)
        context.set("value", setValueAtIndex(computed("_value"), event.index, nextValue))
      },
      clearValue({ context, prop }) {
        const nextValue = Array.from<string>({ length: prop("count") }).fill("")
        context.set("value", nextValue)
      },
      clearFocusedValue({ context, computed }) {
        const focusedIndex = context.get("focusedIndex")
        if (focusedIndex === -1) return
        // Splice and shift remaining values left to avoid holes
        const value = [...computed("_value")]
        value.splice(focusedIndex, 1)
        value.push("")
        context.set("value", value)
      },
      setFocusIndexToFirst({ context }) {
        context.set("focusedIndex", 0)
      },
      setFocusIndexToLast({ context, computed }) {
        context.set("focusedIndex", Math.max(computed("filledValueLength") - 1, 0))
      },
      advanceFocusedIndex({ context, computed }) {
        context.set("focusedIndex", Math.min(context.get("focusedIndex") + 1, computed("valueLength") - 1))
      },
      setNextFocusedIndex({ context, computed }) {
        const nextIndex = context.get("focusedIndex") + 1
        const maxIndex = Math.min(computed("filledValueLength"), computed("valueLength") - 1)
        context.set("focusedIndex", Math.min(nextIndex, maxIndex))
      },
      clearValueToFocusedIndex({ context, computed }) {
        const value = computed("_value")
        const focusedIndex = context.get("focusedIndex")
        const end = value[focusedIndex] ? focusedIndex + 1 : focusedIndex
        context.set("value", fill(value.slice(end), value.length))
      },
      clampFocusedIndex({ context, computed }) {
        const maxIndex = Math.min(computed("filledValueLength"), computed("valueLength") - 1)
        if (context.get("focusedIndex") > maxIndex) context.set("focusedIndex", maxIndex)
      },
      setPrevFocusedIndex({ context }) {
        context.set("focusedIndex", Math.max(context.get("focusedIndex") - 1, 0))
      },
      setPastedFocusIndex({ context, computed, event, refs }) {
        const startIndex = getPasteStartIndex(
          event.value,
          context.get("focusedIndex"),
          computed("filledValueLength"),
          computed("valueLength"),
        )
        const nextIndex = Math.min(startIndex + Array.from<string>(event.value).length, computed("valueLength") - 1)
        refs.get("pasteFocusFrame").request(() => {
          context.set("focusedIndex", nextIndex)
        })
      },
      cancelPasteFocus({ refs }) {
        refs.get("pasteFocusFrame").cancel()
      },
      cancelFrames({ refs }) {
        refs.get("pasteFrame").cancel()
        refs.get("pasteFocusFrame").cancel()
        refs.get("selectFrame").cancel()
      },
      requestFormSubmit({ scope }) {
        // Submit regardless of completeness so native validation can report it
        const form = dom.getHiddenInputEl(scope)?.form ?? dom.getFirstInputEl(scope)?.form
        form?.requestSubmit()
      },
      autoSubmitIfNeeded({ computed, prop, scope }) {
        if (!prop("autoSubmit") || !computed("isValueComplete")) return
        const inputEl = dom.getHiddenInputEl(scope)
        inputEl?.form?.requestSubmit()
      },
    },
  },
})

function getNextValue(current: string, next: string) {
  let nextValue = next
  if (current[0] === next[0]) {
    nextValue = next[1]
  } else if (current[0] === next[1]) {
    nextValue = next[0]
  }
  const chars = nextValue.split("")
  nextValue = chars[chars.length - 1]
  return nextValue ?? ""
}

function getPasteStartIndex(value: string, focusedIndex: number, filledLength: number, length: number) {
  if (Array.from(value).length >= length) return 0
  return Math.min(focusedIndex, filledLength)
}

function fill(value: string[], count: number | undefined) {
  // Guard against an undefined/zero count so we never collapse a provided value to an empty array
  const length = count || value.length
  return Array.from<string>({ length })
    .fill("")
    .map((v, i) => value[i] || v)
}
