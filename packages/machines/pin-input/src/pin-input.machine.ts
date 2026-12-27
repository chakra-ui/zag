import { setup } from "@zag-js/core"
import { AnimationFrame } from "@zag-js/dom-query"
import { dispatchInputValueEvent, trackFormControl } from "@zag-js/dom-query/form"
import { isEqual } from "@zag-js/utils/object"
import { ensureProps, warn } from "@zag-js/utils/guard"
import { setValueAtIndex } from "@zag-js/utils/number"
import * as dom from "./pin-input.dom"
import type { PinInputSchema, ValueChangeReason, ValueInvalidReason } from "./pin-input.types"

const { choose, createMachine } = setup<PinInputSchema>()

export const machine = createMachine({
  props({ props }) {
    ensureProps(props, ["count"], "pin-input")
    return {
      otp: false,
      validationType: "numeric",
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
          const reason = getRefs().get("frameReason") ?? (getEvent().src as ValueChangeReason | undefined)
          const details = { value, valueAsString: value.join(""), reason }
          prop("onValueChange")?.(details)
          if (isComplete(value, prop("count"))) prop("onValueComplete")?.(details)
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
      frameReason: null,
      pasteFrame: AnimationFrame.create(),
      pasteFocusFrame: AnimationFrame.create(),
      selectFrame: AnimationFrame.create(),
    }
  },

  computed: {
    slotValues: ({ context, prop }) => fill(context.get("value"), prop("count")),
    valueLength: ({ computed }) => computed("slotValues").length,
    filledLength: ({ computed }) => computed("slotValues").filter((v) => v?.trim() !== "").length,
    isValueComplete: ({ computed }) => computed("valueLength") === computed("filledLength"),
    valueAsString: ({ computed }) => computed("slotValues").join(""),
    focusedValue: ({ computed, context }) => computed("slotValues")[context.get("focusedIndex")] || "",
  },

  entry: choose([
    {
      guard: "autoFocus",
      actions: ["warnOnCountMismatch", "setFocusedIndexToFirst"],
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
      action(["autoSubmitIfNeeded"])
    })
  },

  on: {
    "VALUE.SET": {
      actions: ["setValue"],
    },
    "VALUE.RESET": {
      actions: ["resetValue"],
    },
    "VALUE.CLEAR": {
      actions: ["clearValue", "setFocusedIndexToFirst"],
    },
    "PASTE.COMPLETE": [
      {
        guard: "isSameCode",
        actions: ["invokeOnComplete", "autoSubmitIfNeeded"],
      },
      { actions: ["autoSubmitIfNeeded"] },
    ],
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
          actions: ["setFocusedValue", "syncInputAtIndex", "advanceFocusedIndex"],
        },
        "INPUT.ADVANCE": {
          actions: ["advanceFocusedIndex"],
        },

        "INPUT.PASTE": {
          actions: ["setPastedValue", "setPastedFocusedIndex"],
        },
        "INPUT.FOCUS": {
          actions: ["setFocusedIndex", "focusInput"],
        },
        "INPUT.BLUR": {
          target: "idle",
          actions: ["clearFocusedIndex"],
        },
        "INPUT.DELETE": {
          guard: "hasFocusedValue",
          actions: ["clearFocusedValue"],
        },
        "INPUT.DELETE_TO_START": {
          actions: ["clearValueToStart", "setFocusedIndexToFirst"],
        },
        "INPUT.FOCUS_PREVIOUS": {
          actions: ["setPreviousFocusedIndex"],
        },
        "INPUT.FOCUS_NEXT": {
          actions: ["setNextFocusedIndex"],
        },
        "INPUT.FOCUS_FIRST": {
          actions: ["setFocusedIndexToFirst"],
        },
        "INPUT.FOCUS_LAST": {
          actions: ["setFocusedIndexToLast"],
        },
        "INPUT.BACKSPACE": [
          {
            guard: "hasFocusedValue",
            actions: ["clearFocusedValue", "setPreviousFocusedIndex"],
          },
          {
            actions: ["setPreviousFocusedIndex", "clearFocusedValue"],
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
      isSameCode: ({ event }) => !!event.sameCode,
      autoFocus: ({ prop }) => !!prop("autoFocus"),
      hasFocusedValue: ({ context, computed }) => computed("slotValues")[context.get("focusedIndex")] !== "",
    },

    effects: {
      trackFormControl({ context, scope, send }) {
        return trackFormControl(dom.getHiddenInputEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            send({ type: "VALUE.RESET", src: "form-reset" })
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
      invokeOnComplete({ computed, prop, event }) {
        if (!computed("isValueComplete")) return
        prop("onValueComplete")?.({
          value: computed("slotValues"),
          valueAsString: computed("valueAsString"),
          reason: event.src as ValueChangeReason,
        })
      },
      invokeOnInvalid({ context, event, prop }) {
        prop("onValueInvalid")?.({
          value: event.value,
          index: context.get("focusedIndex"),
          reason: event.src as ValueInvalidReason,
        })
      },
      clearFocusedIndex({ context }) {
        context.set("focusedIndex", -1)
      },
      setFocusedIndex({ context, event, computed }) {
        const maxIndex = Math.min(computed("filledLength"), computed("valueLength") - 1)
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
          context.set("value", setValueAtIndex(computed("slotValues"), focusedIndex, value))
        })
      },
      syncInputAtIndex({ context, event, scope }) {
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
          computed("filledLength"),
          computed("valueLength"),
        )
        refs.get("pasteFrame").request(() => {
          const value = [...computed("slotValues")]
          const chars = Array.from<string>(event.value).slice(0, value.length - startIndex)
          value.splice(startIndex, chars.length, ...chars)
          const wasComplete = computed("isValueComplete")
          const sameCode = isEqual(value, computed("slotValues"))
          refs.set("frameReason", event.src as ValueChangeReason)
          flush(() => {
            context.set("value", value)
          })
          refs.set("frameReason", null)
          if (wasComplete) send({ type: "PASTE.COMPLETE", src: event.src, sameCode })
        })
      },
      resetValue({ context }) {
        context.set("value", context.initial("value"))
      },
      clearValue({ context, prop }) {
        const nextValue = Array.from<string>({ length: prop("count") }).fill("")
        context.set("value", nextValue)
      },
      clearFocusedValue({ context, computed }) {
        const focusedIndex = context.get("focusedIndex")
        if (focusedIndex === -1) return
        // Splice and shift remaining values left to avoid holes
        const value = [...computed("slotValues")]
        value.splice(focusedIndex, 1)
        value.push("")
        context.set("value", value)
      },
      setFocusedIndexToFirst({ context }) {
        context.set("focusedIndex", 0)
      },
      setFocusedIndexToLast({ context, computed }) {
        context.set("focusedIndex", Math.max(computed("filledLength") - 1, 0))
      },
      advanceFocusedIndex({ context, computed }) {
        context.set("focusedIndex", Math.min(context.get("focusedIndex") + 1, computed("valueLength") - 1))
      },
      setNextFocusedIndex({ context, computed }) {
        const nextIndex = context.get("focusedIndex") + 1
        const maxIndex = Math.min(computed("filledLength"), computed("valueLength") - 1)
        context.set("focusedIndex", Math.min(nextIndex, maxIndex))
      },
      clearValueToStart({ context, computed }) {
        const value = computed("slotValues")
        const focusedIndex = context.get("focusedIndex")
        const end = value[focusedIndex] ? focusedIndex + 1 : focusedIndex
        context.set("value", fill(value.slice(end), value.length))
      },
      clampFocusedIndex({ context, computed }) {
        const maxIndex = Math.min(computed("filledLength"), computed("valueLength") - 1)
        if (context.get("focusedIndex") <= maxIndex) return
        // Called from a watcher, where a synced value can't flush
        queueMicrotask(() => context.set("focusedIndex", maxIndex))
      },
      setPreviousFocusedIndex({ context }) {
        context.set("focusedIndex", Math.max(context.get("focusedIndex") - 1, 0))
      },
      setPastedFocusedIndex({ context, computed, event, refs }) {
        const startIndex = getPasteStartIndex(
          event.value,
          context.get("focusedIndex"),
          computed("filledLength"),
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

const isComplete = (value: string[], count: number) =>
  value.length >= count && value.slice(0, count).every((char) => char?.trim() !== "")
