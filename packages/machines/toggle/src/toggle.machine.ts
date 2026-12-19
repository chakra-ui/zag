import { createMachine } from "@zag-js/core"
import type { PressedState, ToggleSchema } from "./toggle.types"

export const machine = createMachine<ToggleSchema>({
  props({ props }) {
    return {
      defaultPressed: false,
      ...props,
    }
  },

  context({ prop, bindable }) {
    return {
      pressed: bindable<PressedState>(() => ({
        value: prop("pressed"),
        defaultValue: prop("defaultPressed"),
        onChange(value) {
          // only a press or `setPressed` changes it, so it's never mixed here
          prop("onPressedChange")?.({ pressed: value === true })
        },
      })),
    }
  },

  initialState() {
    return "idle"
  },

  on: {
    "PRESS.TOGGLE": {
      actions: ["togglePressed"],
    },
    "PRESS.SET": {
      actions: ["setPressed"],
    },
  },

  states: {
    idle: {},
  },

  implementations: {
    actions: {
      togglePressed({ context }) {
        // a mixed toggle becomes pressed
        context.set("pressed", context.get("pressed") !== true)
      },
      setPressed({ context, event }) {
        context.set("pressed", event.value)
      },
    },
  },
})
