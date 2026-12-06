import { createMachine, type Params } from "@zag-js/core"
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

  context({ prop, bindable }) {
    return {
      visible: bindable(() => ({
        value: prop("visible"),
        defaultValue: prop("defaultVisible"),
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
        "VISIBILITY.TOGGLE": {
          actions: ["toggleVisibility"],
        },
        "FORM.SUBMIT": {
          actions: ["hideOnFormSubmit"],
        },
        "FORM.RESET": {
          actions: ["resetVisibility"],
        },
        "PAGE.HIDE": {
          actions: ["hideOnPageHide"],
        },
        "CAPS_LOCK.SET": {
          actions: ["setCapsLock"],
        },
        "TRIGGER.CLICK": [
          {
            guard: "isKeyboardClick",
            actions: ["toggleVisibilityFromTrigger"],
          },
          {
            actions: ["toggleVisibilityFromTrigger", "focusInputEl"],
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
      setVisibility(params) {
        setVisibility(params, params.event.value, "script")
      },
      setCapsLock({ context, event }) {
        context.set("capsLock", event.value)
      },
      toggleVisibility(params) {
        setVisibility(params, !params.context.get("visible"), "script")
      },
      toggleVisibilityFromTrigger(params) {
        setVisibility(params, !params.context.get("visible"), "trigger-click")
      },
      hideOnFormSubmit(params) {
        setVisibility(params, false, "form-submit")
      },
      hideOnPageHide(params) {
        setVisibility(params, false, "page-hide")
      },
      resetVisibility(params) {
        setVisibility(params, !!params.prop("defaultVisible"), "form-reset")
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
            send({ type: "FORM.SUBMIT" })
          }),
          addGlobalEvent<Event>(form, "reset", (event) => {
            if (event.defaultPrevented) return
            send({ type: "FORM.RESET" })
          }),
        ]

        return () => cleanups.forEach((cleanup) => cleanup())
      },

      trackPageHide({ scope, send }) {
        return addGlobalEvent(scope.getWin(), "pagehide", () => {
          send({ type: "PAGE.HIDE" })
        })
      },
    },
  },
})

function setVisibility(params: Params<PasswordInputSchema>, visible: boolean, reason: VisibilityChangeReason) {
  const { context, prop } = params
  if (visible === context.get("visible")) return
  context.set("visible", visible)
  prop("onVisibilityChange")?.({ visible, reason })
}
