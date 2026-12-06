import { createMachine } from "@zag-js/core"
import { addGlobalEvent } from "@zag-js/dom-query"
import { uuid } from "@zag-js/utils/functions"
import * as dom from "./password-input.dom"
import type { PasswordInputSchema, VisibilityChangeReason } from "./password-input.types"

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

  context({ prop, bindable, getEvent }) {
    return {
      visible: bindable(() => ({
        value: prop("visible"),
        defaultValue: prop("defaultVisible"),
        onChange(value) {
          const event = getEvent()
          const reason = event.type === "TRIGGER.CLICK" ? "trigger-click" : event.src
          prop("onVisibilityChange")?.({ visible: value, reason: reason as VisibilityChangeReason | undefined })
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

  effects: ["trackFormEvents", "trackPageHide"],

  states: {
    idle: {
      on: {
        "VISIBILITY.SET": {
          actions: ["setVisibility"],
        },
        "VISIBILITY.HIDE": {
          actions: ["hideInputEl", "hide"],
        },
        "VISIBILITY.RESET": {
          actions: ["resetVisibility"],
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
      hide({ context }) {
        context.set("visible", false)
      },
      resetVisibility({ context, prop }) {
        context.set("visible", !!prop("defaultVisible"))
      },
      // Set the type right away: a password manager reads it on submit, and the page cache saves it on hide
      hideInputEl({ scope }) {
        const inputEl = dom.getInputEl(scope)
        if (inputEl) inputEl.type = "password"
      },
      focusInputEl({ scope }) {
        const inputEl = dom.getInputEl(scope)
        inputEl?.focus()
      },
    },

    effects: {
      trackFormEvents({ scope, send }) {
        const form = dom.getInputEl(scope)?.form
        if (!form) return

        const cleanups = [
          addGlobalEvent<Event>(form, "submit", () => {
            send({ type: "VISIBILITY.HIDE", src: "form-submit" })
          }),
          addGlobalEvent<Event>(form, "reset", (event) => {
            if (event.defaultPrevented) return
            send({ type: "VISIBILITY.RESET", src: "form-reset" })
          }),
        ]

        return () => cleanups.forEach((cleanup) => cleanup())
      },

      trackPageHide({ scope, send }) {
        return addGlobalEvent(scope.getWin(), "pagehide", () => {
          send({ type: "VISIBILITY.HIDE", src: "page-hide" })
        })
      },
    },
  },
})
