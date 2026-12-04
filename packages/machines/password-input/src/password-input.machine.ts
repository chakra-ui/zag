import { createMachine } from "@zag-js/core"
import type { PasswordInputSchema } from "./password-input.types"
import * as dom from "./password-input.dom"
import { uuid } from "@zag-js/utils/functions"

export const machine = createMachine<PasswordInputSchema>({
  props({ props }) {
    return {
      id: uuid(),
      defaultVisible: false,
      autoComplete: "current-password",
      ignorePasswordManagers: false,
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
    }
  },

  context({ prop, bindable }) {
    return {
      visible: bindable(() => ({
        value: prop("visible"),
        defaultValue: prop("defaultVisible"),
        onChange(value) {
          prop("onVisibilityChange")?.({ visible: value })
        },
      })),
      capsLock: bindable(() => ({
        defaultValue: false,
      })),
    }
  },

  initialState() {
    return "idle"
  },

  effects: ["trackFormEvents"],

  states: {
    idle: {
      on: {
        "VISIBILITY.SET": {
          actions: ["setVisibility"],
        },
        "CAPS_LOCK.SET": {
          actions: ["setCapsLock"],
        },
        "TRIGGER.CLICK": [
          {
            guard: "isKeyboardClick",
            actions: ["toggleVisibility"],
          },
          {
            actions: ["toggleVisibility", "focusInputEl"],
          },
        ],
      },
    },
  },

  implementations: {
    guards: {
      isKeyboardClick: ({ event }) => event.src === "keyboard",
    },

    actions: {
      setVisibility({ context, event }) {
        context.set("visible", event.value)
      },
      setCapsLock({ context, event }) {
        context.set("capsLock", event.value)
      },
      toggleVisibility({ context }) {
        context.set("visible", (c) => !c)
      },
      focusInputEl({ scope }) {
        const inputEl = dom.getInputEl(scope)
        inputEl?.focus()
      },
    },

    effects: {
      trackFormEvents({ scope, send }) {
        const inputEl = dom.getInputEl(scope)
        const form = inputEl?.form
        if (!form) return

        const win = scope.getWin()
        const controller = new win.AbortController()

        form.addEventListener(
          "reset",
          (event) => {
            if (event.defaultPrevented) return
            send({ type: "VISIBILITY.SET", value: false })
          },
          { signal: controller.signal },
        )

        form.addEventListener(
          "submit",
          () => {
            send({ type: "VISIBILITY.SET", value: false })
          },
          { signal: controller.signal },
        )

        return () => controller.abort()
      },
    },
  },
})
