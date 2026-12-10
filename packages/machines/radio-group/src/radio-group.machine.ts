import { createMachine } from "@zag-js/core"
import { dispatchInputCheckedEvent, trackFormControl } from "@zag-js/dom-query/form"
import { trackRenderedParts } from "@zag-js/dom-query/observe"
import { trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import * as dom from "./radio-group.dom"
import type { RadioGroupSchema } from "./radio-group.types"

export const machine = createMachine<RadioGroupSchema>({
  props({ props }) {
    return {
      orientation: "vertical",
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

  context({ prop, bindable }) {
    return {
      rendered: bindable<{ label: boolean }>(() => ({
        defaultValue: { label: true },
      })),
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value) {
          prop("onValueChange")?.({ value })
        },
      })),
      activeValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      focusedValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      focusVisibleValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      hoveredValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      fieldsetDisabled: bindable<boolean>(() => ({
        defaultValue: false,
      })),
    }
  },

  computed: {
    isDisabled: ({ prop, context }) => !!prop("disabled") || context.get("fieldsetDisabled"),
  },

  effects: ["trackFormControlState", "trackFocusVisible", "trackRenderedElements"],

  watch({ track, action, context }) {
    track([() => context.get("value")], () => {
      action(["syncInputElements"])
    })
  },

  on: {
    // From code: the inputs don't fire their own change events
    "VALUE.SET": {
      actions: ["setValue", "dispatchChangeEvent"],
    },
    "ITEM.CHECK": {
      actions: ["setValue", "syncInputElements"],
    },
    "ITEM.POINTER_MOVE": {
      actions: ["setHoveredValue"],
    },
    "ITEM.POINTER_LEAVE": {
      actions: ["clearHoveredValue"],
    },
    "ITEM.PRESS": {
      actions: ["setActiveValue"],
    },
    "ITEM.RELEASE": {
      actions: ["clearActiveValue"],
    },
    "ITEM.FOCUS": {
      actions: ["setFocusedValue"],
    },
    "ITEM.BLUR": {
      actions: ["clearFocusedValue"],
    },
  },

  states: {
    idle: {},
  },

  implementations: {
    effects: {
      trackRenderedElements({ context, scope }) {
        return trackRenderedParts({
          getContainerEl: () => dom.getRootEl(scope),
          getRootNode: () => scope.getRootNode(),
          parts: { label: () => dom.getLabelEl(scope) },
          onChange: (rendered) => context.set("rendered", rendered),
        })
      },

      trackFormControlState({ context, scope }) {
        return trackFormControl(dom.getRootEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            context.set("value", context.initial("value"))
          },
        })
      },
      trackFocusVisible({ scope }) {
        return trackFocusVisible({ root: scope.getRootNode?.() })
      },
    },

    actions: {
      setValue({ context, event }) {
        context.set("value", event.value)
      },
      setHoveredValue({ context, event }) {
        context.set("hoveredValue", event.value)
      },
      clearHoveredValue({ context }) {
        context.set("hoveredValue", null)
      },
      setActiveValue({ context, event }) {
        context.set("activeValue", event.value)
      },
      clearActiveValue({ context }) {
        context.set("activeValue", null)
      },
      setFocusedValue({ context, event }) {
        context.set("focusedValue", event.value)
        context.set("focusVisibleValue", event.focusVisible ? event.value : null)
      },
      clearFocusedValue({ context }) {
        context.set("focusedValue", null)
        context.set("focusVisibleValue", null)
      },
      syncInputElements({ context, scope }) {
        const inputs = dom.getInputEls(scope)
        inputs.forEach((input) => {
          input.checked = input.value === context.get("value")
        })
      },
      dispatchChangeEvent({ context, scope }) {
        const inputEls = dom.getInputEls(scope)
        inputEls.forEach((inputEl) => {
          const checked = inputEl.value === context.get("value")
          if (checked === inputEl.checked) return
          dispatchInputCheckedEvent(inputEl, { checked })
        })
      },
    },
  },
})
