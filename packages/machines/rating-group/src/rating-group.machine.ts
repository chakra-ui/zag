import { createMachine } from "@zag-js/core"
import { AnimationFrame } from "@zag-js/dom-query"
import { trackFormControl } from "@zag-js/dom-query/form"
import * as dom from "./rating-group.dom"
import type { RatingGroupSchema, ValueChangeReason } from "./rating-group.types"

export const machine = createMachine<RatingGroupSchema>({
  props({ props }) {
    return {
      name: "rating",
      count: 5,
      dir: "ltr",
      defaultValue: -1,
      ...props,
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
    track([() => prop("allowHalf")], () => {
      action(["roundValueIfNeeded"])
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

  exit: ["cancelFocusActiveRadio"],

  effects: ["trackFormControlState"],

  on: {
    SET_VALUE: {
      actions: ["setValue"],
    },
    CLEAR_VALUE: {
      actions: ["clearValue"],
    },
    FORM_RESET: {
      actions: ["resetValue"],
    },
  },

  states: {
    idle: {
      entry: ["clearHoveredValue"],
      on: {
        GROUP_POINTER_OVER: {
          target: "hover",
        },
        POINTER_OVER: {
          target: "hover",
          actions: ["setHoveredValue"],
        },
        FOCUS: {
          target: "focus",
        },
        CLICK: {
          actions: ["setValue", "focusActiveRadio"],
        },
      },
    },

    focus: {
      exit: ["cancelFocusActiveRadio"],
      on: {
        POINTER_OVER: {
          actions: ["setHoveredValue"],
        },
        GROUP_POINTER_LEAVE: {
          actions: ["clearHoveredValue"],
        },
        BLUR: {
          target: "idle",
        },
        SPACE: {
          guard: "isValueEmpty",
          actions: ["setValue"],
        },
        CLICK: {
          actions: ["setValue", "focusActiveRadio"],
        },
        ARROW_LEFT: {
          actions: ["setPrevValue", "focusActiveRadio"],
        },
        ARROW_RIGHT: {
          actions: ["setNextValue", "focusActiveRadio"],
        },
        HOME: {
          actions: ["setValueToMin", "focusActiveRadio"],
        },
        END: {
          actions: ["setValueToMax", "focusActiveRadio"],
        },
      },
    },

    hover: {
      on: {
        POINTER_OVER: {
          actions: ["setHoveredValue"],
        },
        GROUP_POINTER_LEAVE: [
          {
            guard: "isRadioFocused",
            target: "focus",
            actions: ["clearHoveredValue"],
          },
          {
            target: "idle",
            actions: ["clearHoveredValue"],
          },
        ],
        CLICK: {
          actions: ["setValue", "focusActiveRadio"],
        },
      },
    },
  },

  implementations: {
    guards: {
      isInteractive: ({ prop }) => !(prop("disabled") || prop("readOnly")),
      isHoveredValueEmpty: ({ context }) => context.get("hoveredValue") === -1,
      isValueEmpty: ({ context }) => context.get("value") <= 0,
      isRadioFocused: ({ scope }) => !!dom.getControlEl(scope)?.contains(scope.getActiveElement()),
    },

    effects: {
      trackFormControlState({ context, scope, send }) {
        return trackFormControl(dom.getHiddenInputEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            send({ type: "FORM_RESET", src: "form-reset" })
          },
        })
      },
    },

    actions: {
      clearHoveredValue({ context }) {
        context.set("hoveredValue", -1)
      },
      focusActiveRadio({ scope, context, refs }) {
        refs.get("focusFrame").request(() => dom.getRadioEl(scope, context.get("value"))?.focus())
      },
      cancelFocusActiveRadio({ refs }) {
        refs.get("focusFrame").cancel()
      },
      setPrevValue({ context, prop }) {
        const factor = prop("allowHalf") ? 0.5 : 1
        context.set("value", Math.max(0, context.get("value") - factor))
      },
      setNextValue({ context, prop }) {
        const factor = prop("allowHalf") ? 0.5 : 1
        const value = context.get("value") === -1 ? 0 : context.get("value")
        context.set("value", Math.min(prop("count"), value + factor))
      },
      setValueToMin({ context }) {
        context.set("value", 1)
      },
      setValueToMax({ context, prop }) {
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
        const half = prop("allowHalf") && event.isMidway
        const factor = half ? 0.5 : 0
        context.set("hoveredValue", event.index - factor)
      },
      roundValueIfNeeded({ context, prop }) {
        if (prop("allowHalf")) return
        context.set("value", Math.round(context.get("value")))
      },
      dispatchChangeEvent({ context, scope }) {
        dom.dispatchChangeEvent(scope, context.get("value"))
      },
    },
  },
})
