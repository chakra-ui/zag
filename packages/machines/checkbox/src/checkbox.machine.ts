import { createGuards, createMachine } from "@zag-js/core"
import {
  dispatchInputCheckedEvent,
  setElementChecked,
  trackFormControl,
  trackPress,
  trackRenderedParts,
} from "@zag-js/dom-query"
import { trackFocusVisible } from "@zag-js/focus-visible"
import * as dom from "./checkbox.dom"
import type { CheckboxSchema, CheckedState } from "./checkbox.types"

const { not } = createGuards<CheckboxSchema>()

export const machine = createMachine<CheckboxSchema>({
  props({ props }) {
    return {
      value: "on",
      ...props,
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

  watch({ track, context, prop, action }) {
    track([() => prop("disabled")], () => {
      action(["removeFocusIfNeeded"])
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
        actions: ["setChecked", "restoreControlledInput"],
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
    },

    effects: {
      trackPressEvent({ context, computed, scope }) {
        if (computed("disabled")) return
        return trackPress({
          pointerNode: dom.getRootEl(scope),
          keyboardNode: dom.getHiddenInputEl(scope),
          isValidKey: (event) => event.key === " ",
          onPress: () => context.set("active", false),
          onPressStart: () => context.set("active", true),
          onPressEnd: () => context.set("active", false),
        })
      },

      trackFocusVisible({ computed, scope }) {
        if (computed("disabled")) return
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
        syncInputElement(dom.getHiddenInputEl(scope), context.get("checked"))
      },
      restoreControlledInput({ context, prop, scope }) {
        if (prop("checked") === undefined) return
        // Native activation changes checked before the click. Restore the current
        // controlled state even when the parent did not change the prop.
        queueMicrotask(() => {
          syncInputElement(dom.getHiddenInputEl(scope), context.get("checked"))
        })
      },
      removeFocusIfNeeded({ context, prop }) {
        if (prop("disabled") && context.get("focused")) {
          context.set("focused", false)
          context.set("focusVisible", false)
        }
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

function syncInputElement(input: HTMLInputElement | null, checked: CheckedState) {
  if (!input) return
  setElementChecked(input, isChecked(checked))
  input.indeterminate = isIndeterminate(checked)
}
