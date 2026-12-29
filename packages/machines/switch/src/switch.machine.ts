import { createGuards, createMachine } from "@zag-js/core"
import { dispatchInputCheckedEvent, trackFormControl } from "@zag-js/dom-query/form"
import { trackRenderedParts } from "@zag-js/dom-query/observe"
import { trackPress } from "@zag-js/dom-query/press"
import { trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import * as dom from "./switch.dom"
import type { SwitchSchema } from "./switch.types"

const { not } = createGuards<SwitchSchema>()

export const machine = createMachine<SwitchSchema>({
  props({ props }) {
    return {
      defaultChecked: false,
      label: "switch",
      value: "on",
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
    }
  },

  initialState() {
    return "ready"
  },

  context({ prop, bindable }) {
    return {
      checked: bindable<boolean>(() => ({
        defaultValue: prop("defaultChecked"),
        value: prop("checked"),
        onChange(value) {
          prop("onCheckedChange")?.({ checked: value })
        },
      })),
      fieldsetDisabled: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      focusVisible: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      active: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      focused: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      hovered: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      rendered: bindable<{ label: boolean }>(() => ({
        defaultValue: { label: true },
      })),
    }
  },

  computed: {
    isDisabled: ({ context, prop }) => prop("disabled") || context.get("fieldsetDisabled"),
  },

  watch({ track, computed, context, action }) {
    track([() => computed("isDisabled")], () => {
      action(["clearInteractionIfDisabled"])
    })
    track([() => context.get("checked")], () => {
      action(["syncInputElement"])
    })
  },

  effects: ["trackFormControlState", "trackPressEvent", "trackFocusVisible", "trackRenderedElements"],

  on: {
    "CHECKED.TOGGLE": [
      {
        guard: not("isTrusted"),
        actions: ["toggleChecked", "dispatchChangeEvent"],
      },
      {
        actions: ["toggleChecked"],
      },
    ],
    "CHECKED.SET": [
      {
        guard: not("isTrusted"),
        actions: ["setChecked", "dispatchChangeEvent"],
      },
      {
        // The browser already toggled the input, so undo it if the parent keeps the old value
        guard: "isControlled",
        actions: ["setChecked", "restoreInputElement"],
      },
      {
        actions: ["setChecked"],
      },
    ],
    "CONTEXT.SET": {
      actions: ["setContext"],
    },
  },

  states: {
    ready: {},
  },

  implementations: {
    guards: {
      isTrusted: ({ event }) => !!event.isTrusted,
      isControlled: ({ prop }) => prop("checked") !== undefined,
    },
    effects: {
      trackPressEvent({ computed, scope, context }) {
        return trackPress({
          pointerNode: dom.getRootEl(scope),
          keyboardNode: dom.getHiddenInputEl(scope),
          isValidKey: (event) => event.key === " ",
          onPressStart() {
            if (computed("isDisabled")) return
            context.set("active", true)
          },
          onPressEnd: () => context.set("active", false),
        })
      },
      trackFocusVisible({ scope }) {
        return trackFocusVisible({ root: scope.getRootNode() })
      },
      trackFormControlState({ context, send, scope }) {
        return trackFormControl(dom.getHiddenInputEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            const checked = context.initial("checked")
            send({ type: "CHECKED.SET", checked: !!checked, src: "form-reset" })
          },
        })
      },
      trackRenderedElements({ context, scope }) {
        return trackRenderedParts({
          getContainerEl: () => dom.getRootEl(scope),
          getRootNode: () => scope.getRootNode(),
          parts: { label: () => dom.getLabelEl(scope) },
          onChange: (rendered) => context.set("rendered", rendered),
        })
      },
    },

    actions: {
      setContext({ context, event }) {
        for (const key in event.context) {
          context.set(key as any, event.context[key])
        }
      },
      syncInputElement({ context, scope }) {
        dom.syncHiddenInput(scope, !!context.get("checked"))
      },
      restoreInputElement({ context, scope }) {
        // Runs after the parent's update renders, so an accepted value isn't undone
        queueMicrotask(() => {
          dom.syncHiddenInput(scope, !!context.get("checked"))
        })
      },
      // A disabled switch gets no blur or pointer leave to clear these
      clearInteractionIfDisabled({ context, computed }) {
        if (!computed("isDisabled")) return
        context.set("focused", false)
        context.set("focusVisible", false)
        context.set("hovered", false)
        context.set("active", false)
      },
      setChecked({ context, event }) {
        context.set("checked", event.checked)
      },
      toggleChecked({ context }) {
        context.set("checked", !context.get("checked"))
      },
      dispatchChangeEvent({ context, scope }) {
        queueMicrotask(() => {
          const inputEl = dom.getHiddenInputEl(scope)
          dispatchInputCheckedEvent(inputEl, { checked: context.get("checked") })
        })
      },
    },
  },
})
