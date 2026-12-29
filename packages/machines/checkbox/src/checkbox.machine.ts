import { createGuards, createMachine } from "@zag-js/core"
import { dispatchInputCheckedEvent, trackFormControl } from "@zag-js/dom-query/form"
import { trackRenderedParts } from "@zag-js/dom-query/observe"
import { trackPress } from "@zag-js/dom-query/press"
import { trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import * as dom from "./checkbox.dom"
import type { CheckboxSchema, CheckedState } from "./checkbox.types"

const { not } = createGuards<CheckboxSchema>()

export const machine = createMachine<CheckboxSchema>({
  props({ props }) {
    return {
      value: "on",
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
      defaultChecked: props.defaultChecked ?? false,
    }
  },

  initialState() {
    return "ready"
  },

  context({ prop, bindable }) {
    return {
      checked: bindable(() => ({
        defaultValue: prop("defaultChecked"),
        value: prop("checked"),
        onChange(checked) {
          prop("onCheckedChange")?.({ checked })
        },
      })),
      fieldsetDisabled: bindable(() => ({ defaultValue: false })),
      focusVisible: bindable(() => ({ defaultValue: false })),
      active: bindable(() => ({ defaultValue: false })),
      focused: bindable(() => ({ defaultValue: false })),
      hovered: bindable(() => ({ defaultValue: false })),
      rendered: bindable<{ label: boolean }>(() => ({
        defaultValue: { label: true },
      })),
    }
  },

  entry: ["syncInputElement"],

  watch({ track, context, computed, action }) {
    track([() => computed("disabled")], () => {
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

  computed: {
    indeterminate: ({ context }) => isIndeterminate(context.get("checked")),
    checked: ({ context }) => isChecked(context.get("checked")),
    disabled: ({ context, prop }) => !!prop("disabled") || context.get("fieldsetDisabled"),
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
      trackPressEvent({ context, computed, scope }) {
        return trackPress({
          pointerNode: dom.getRootEl(scope),
          keyboardNode: dom.getHiddenInputEl(scope),
          isValidKey: (event) => event.key === " ",
          onPressStart() {
            if (computed("disabled")) return
            context.set("active", true)
          },
          onPressEnd: () => context.set("active", false),
        })
      },

      trackFocusVisible({ scope }) {
        return trackFocusVisible({ root: scope.getRootNode?.() })
      },

      trackFormControlState({ context, scope }) {
        return trackFormControl(dom.getHiddenInputEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            context.set("checked", context.initial("checked"))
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
        dom.syncHiddenInput(scope, context.get("checked"))
      },
      restoreInputElement({ context, scope }) {
        // Runs after the parent's update renders, so an accepted value isn't undone
        queueMicrotask(() => {
          dom.syncHiddenInput(scope, context.get("checked"))
        })
      },
      // A disabled checkbox gets no blur or pointer leave to clear these
      clearInteractionIfDisabled({ context, computed }) {
        if (!computed("disabled")) return
        context.set("focused", false)
        context.set("focusVisible", false)
        context.set("hovered", false)
        context.set("active", false)
      },
      setChecked({ context, event }) {
        context.set("checked", event.checked)
      },
      toggleChecked({ context, computed }) {
        const checked = isIndeterminate(computed("checked")) ? true : !computed("checked")
        context.set("checked", checked)
      },
      dispatchChangeEvent({ computed, scope }) {
        queueMicrotask(() => {
          const inputEl = dom.getHiddenInputEl(scope)
          dispatchInputCheckedEvent(inputEl, { checked: computed("checked") })
        })
      },
    },
  },
})

function isIndeterminate(checked?: CheckedState): checked is "indeterminate" {
  return checked === "indeterminate"
}

function isChecked(checked?: CheckedState): checked is boolean {
  return isIndeterminate(checked) ? false : !!checked
}
