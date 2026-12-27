import { createMachine } from "@zag-js/core"
import { AnimationFrame, isFocusOutside } from "@zag-js/dom-query"
import { trackFormControl } from "@zag-js/dom-query/form"
import { decrementValue, incrementValue, roundToStepPrecision } from "@zag-js/utils/number"
import * as dom from "./rating-group.dom"
import type { RatingGroupSchema, ValueChangeReason } from "./rating-group.types"

export const machine = createMachine<RatingGroupSchema>({
  props({ props }) {
    return {
      name: "rating",
      count: 5,
      step: 1,
      dir: "ltr",
      defaultValue: -1,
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

  context({ prop, bindable, getEvent }) {
    return {
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value) {
          const reason = getEvent().src as ValueChangeReason | undefined
          prop("onValueChange")?.({ value, reason })
        },
      })),
      hoveredValue: bindable(() => ({
        defaultValue: -1,
        onChange(value) {
          prop("onHoverChange")?.({ hoveredValue: value })
        },
      })),
      fieldsetDisabled: bindable(() => ({
        defaultValue: false,
      })),
    }
  },

  watch({ track, action, prop, context }) {
    track([() => prop("step")], () => {
      action(["snapValueToStep"])
    })

    track([() => context.get("value")], () => {
      action(["dispatchChangeEvent"])
    })
  },

  computed: {
    isDisabled: ({ context, prop }) => !!prop("disabled") || context.get("fieldsetDisabled"),
    isInteractive: ({ computed, prop }) => !(computed("isDisabled") || prop("readOnly")),
    isHovering: ({ context }) => context.get("hoveredValue") > -1,
  },

  refs() {
    return { focusFrame: AnimationFrame.create() }
  },

  exit: ["cancelFocusCheckedItem"],

  effects: ["trackFormControlState"],

  on: {
    "VALUE.SET": {
      actions: ["setValue"],
    },
    "ITEM.CLICK": {
      actions: ["setValue", "focusCheckedItem"],
    },
    "VALUE.CLEAR": {
      actions: ["clearValue"],
    },
    "VALUE.RESET": {
      actions: ["resetValue"],
    },
  },

  states: {
    idle: {
      entry: ["clearHoveredValue"],
      on: {
        "CONTROL.POINTER_MOVE": {
          target: "hover",
        },
        "ITEM.POINTER_MOVE": {
          target: "hover",
          actions: ["setHoveredValue"],
        },
        "ITEM.FOCUS": {
          target: "focus",
        },
      },
    },

    focus: {
      exit: ["cancelFocusCheckedItem"],
      on: {
        "ITEM.POINTER_MOVE": {
          actions: ["setHoveredValue"],
        },
        "CONTROL.POINTER_LEAVE": {
          actions: ["clearHoveredValue"],
        },
        "ITEM.BLUR": [{ guard: "isHovering", target: "hover" }, { target: "idle" }],
        "ITEM.SELECT": {
          guard: "isValueEmpty",
          actions: ["clearHoveredValue", "setValue"],
        },
        "VALUE.DECREMENT": {
          actions: ["clearHoveredValue", "decrementValue", "focusCheckedItem"],
        },
        "VALUE.INCREMENT": {
          actions: ["clearHoveredValue", "incrementValue", "focusCheckedItem"],
        },
        "VALUE.FIRST": {
          actions: ["clearHoveredValue", "setFirstValue", "focusCheckedItem"],
        },
        "VALUE.LAST": {
          actions: ["clearHoveredValue", "setLastValue", "focusCheckedItem"],
        },
      },
    },

    hover: {
      on: {
        "ITEM.POINTER_MOVE": {
          actions: ["setHoveredValue"],
        },
        "ITEM.FOCUS": {
          target: "focus",
        },
        "CONTROL.POINTER_LEAVE": [
          {
            guard: "isItemFocused",
            target: "focus",
            actions: ["clearHoveredValue"],
          },
          {
            target: "idle",
            actions: ["clearHoveredValue"],
          },
        ],
      },
    },
  },

  implementations: {
    guards: {
      isInteractive: ({ prop }) => !(prop("disabled") || prop("readOnly")),
      isValueEmpty: ({ context }) => context.get("value") <= 0,
      isHovering: ({ computed }) => computed("isHovering"),
      isItemFocused: ({ scope }) => !!dom.getControlEl(scope)?.contains(scope.getActiveElement()),
    },

    effects: {
      trackFormControlState({ context, scope, send }) {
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
      clearHoveredValue({ context }) {
        context.set("hoveredValue", -1)
      },
      focusCheckedItem({ scope, context, refs, event }) {
        const focusVisible = event.focusVisible
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.getItemEl(scope, context.get("value"))?.focus({ focusVisible })
        })
      },
      cancelFocusCheckedItem({ refs }) {
        refs.get("focusFrame").cancel()
      },
      decrementValue({ context, prop }) {
        const value = decrementValue(context.get("value"), prop("step"))
        context.set("value", Math.max(0, value))
      },
      incrementValue({ context, prop }) {
        const value = incrementValue(Math.max(0, context.get("value")), prop("step"))
        context.set("value", Math.min(prop("count"), value))
      },
      setFirstValue({ context }) {
        context.set("value", 1)
      },
      setLastValue({ context, prop }) {
        context.set("value", prop("count"))
      },
      setValue({ context, event }) {
        const hoveredValue = context.get("hoveredValue")
        const value = hoveredValue === -1 ? event.value : hoveredValue
        context.set("value", value)
      },
      resetValue({ context }) {
        context.set("value", context.initial("value"))
      },
      clearValue({ context }) {
        context.set("value", -1)
      },
      setHoveredValue({ context, prop, event }) {
        const step = prop("step")
        const fraction = Math.min(1, Math.floor(event.percent / step) * step + step)
        context.set("hoveredValue", roundToStepPrecision(event.index - 1 + fraction, step))
      },
      snapValueToStep({ context, prop }) {
        const value = context.get("value")
        if (value <= 0) return
        const step = prop("step")
        context.set("value", roundToStepPrecision(Math.round(value / step) * step, step))
      },
      dispatchChangeEvent({ context, scope }) {
        dom.dispatchChangeEvent(scope, context.get("value"))
      },
    },
  },
})
