import { createMachine } from "@zag-js/core"
import { AnimationFrame, isFocusOutside, trackFormControl } from "@zag-js/dom-query"
import * as dom from "./rating-group.dom"
import type { RatingGroupSchema } from "./rating-group.types"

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

  context({ prop, bindable }) {
    return {
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value) {
          prop("onValueChange")?.({ value })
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
  },

  states: {
    idle: {
      entry: ["clearHoveredValue"],
      on: {
        GROUP_POINTER_OVER: {
          target: "hover",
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
        BLUR: [{ guard: "isHovering", target: "hover" }, { target: "idle" }],
        SPACE: {
          guard: "isValueEmpty",
          actions: ["clearHoveredValue", "setValue"],
        },
        CLICK: {
          actions: ["setValue", "focusActiveRadio"],
        },
        ARROW_LEFT: {
          actions: ["clearHoveredValue", "setPrevValue", "focusActiveRadio"],
        },
        ARROW_RIGHT: {
          actions: ["clearHoveredValue", "setNextValue", "focusActiveRadio"],
        },
        HOME: {
          actions: ["clearHoveredValue", "setValueToMin", "focusActiveRadio"],
        },
        END: {
          actions: ["clearHoveredValue", "setValueToMax", "focusActiveRadio"],
        },
      },
    },

    hover: {
      on: {
        POINTER_OVER: {
          actions: ["setHoveredValue"],
        },
        FOCUS: {
          target: "focus",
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
      isHovering: ({ computed }) => computed("isHovering"),
      isRadioFocused: ({ scope }) => !!dom.getControlEl(scope)?.contains(scope.getActiveElement()),
    },

    effects: {
      trackFormControlState({ context, scope }) {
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
      clearHoveredValue({ context }) {
        context.set("hoveredValue", -1)
      },
      focusActiveRadio({ scope, context, refs, event }) {
        const focusVisible = event.focusVisible
        const focusedEl = scope.getActiveElement()
        const rootEl = dom.getRootEl(scope)
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, [rootEl])) return
          dom.getRadioEl(scope, context.get("value"))?.focus({ focusVisible })
        })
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
        // The hovered value carries the half star of a click, but `api.setValue` has its own value
        const value = event.type === "SET_VALUE" || hoveredValue === -1 ? event.value : hoveredValue
        context.set("value", value)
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
