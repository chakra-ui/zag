import { createGuards, createMachine } from "@zag-js/core"
import { AnimationFrame, isFocusOutside } from "@zag-js/dom-query"
import { createSharedMutationObserver } from "@zag-js/dom-query/observe"
import { trackFocusRecovery } from "@zag-js/dom-query/popup"
import { addOrRemove } from "@zag-js/utils/array"
import { isEqual } from "@zag-js/utils/object"
import { isArray, ensureProps } from "@zag-js/utils/guard"
import * as dom from "./toggle-group.dom"
import type { ToggleGroupSchema } from "./toggle-group.types"

const { and, not } = createGuards<ToggleGroupSchema>()

const itemObserver = /* @__PURE__ */ createSharedMutationObserver({
  childList: true,
  subtree: true,
  attributeFilter: ["disabled", "data-disabled", "data-value"],
})

export const machine = createMachine<ToggleGroupSchema>({
  props({ props }) {
    const toolbar = props.toolbar
    return {
      defaultValue: [],
      loopFocus: true,
      deselectable: true,
      ...props,
      orientation: props.orientation ?? toolbar?.orientation ?? "horizontal",
      disabled: props.disabled || toolbar?.disabled,
      rovingFocus: toolbar ? false : (props.rovingFocus ?? true),
    }
  },

  initialState() {
    return "idle"
  },

  effects: ["trackItemMutations", "trackFocusRecovery"],

  context({ prop, bindable }) {
    return {
      value: bindable<string[]>(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value) {
          prop("onValueChange")?.({ value })
        },
      })),
      focusedValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      itemHasTabStop: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      isClickFocus: bindable<boolean>(() => ({
        defaultValue: false,
      })),
    }
  },

  refs() {
    return {
      focusFrame: AnimationFrame.create(),
    }
  },

  exit: ["cancelFocusFrame"],

  on: {
    "VALUE.SET": {
      actions: ["setValue"],
    },
    "TOGGLE.CLICK": {
      actions: ["setValue"],
    },
    "ROOT.MOUSE_DOWN": {
      actions: ["setClickFocus"],
    },
    "ROOT.BLUR": {
      actions: ["clearClickFocus"],
    },
    "ITEMS.MUTATE": {
      guard: and("itemHasTabStop", not("hasReachableTabStop")),
      actions: ["clearItemHasTabStop", "clearFocusedValue"],
    },
  },

  states: {
    // Active only before the first successful focus
    idle: {
      on: {
        "ROOT.FOCUS": {
          target: "focused",
          guard: not("isClickFocus"),
          actions: ["focusEntryToggle", "setItemHasTabStop", "clearClickFocus"],
        },
        "TOGGLE.FOCUS": {
          target: "focused",
          actions: ["setFocusedValue", "setItemHasTabStop"],
        },
      },
    },

    focused: {
      exit: ["cancelFocusFrame"],
      on: {
        "ROOT.BLUR": {
          actions: ["clearClickFocus", "cancelFocusFrame"],
        },
        "ROOT.FOCUS": {
          guard: not("isClickFocus"),
          actions: ["focusEntryToggle", "clearClickFocus"],
        },
        "TOGGLE.FOCUS": {
          actions: ["setFocusedValue", "setItemHasTabStop"],
        },
        "TOGGLE.FOCUS_NEXT": {
          actions: ["focusNextToggle"],
        },
        "TOGGLE.FOCUS_PREV": {
          actions: ["focusPrevToggle"],
        },
        "TOGGLE.FOCUS_FIRST": {
          actions: ["focusFirstToggle"],
        },
        "TOGGLE.FOCUS_LAST": {
          actions: ["focusLastToggle"],
        },
      },
    },
  },

  implementations: {
    guards: {
      isClickFocus: ({ context }) => context.get("isClickFocus"),
      itemHasTabStop: ({ context }) => context.get("itemHasTabStop"),
      // The rendered tabindex lags the state, so check the remembered item
      hasReachableTabStop: ({ context, scope }) => {
        const focusedValue = context.get("focusedValue")
        if (focusedValue != null) return dom.getItemEl(scope, focusedValue) != null
        return dom.hasFocusableItem(scope)
      },
    },

    actions: {
      setClickFocus({ context }) {
        context.set("isClickFocus", true)
      },
      clearClickFocus({ context }) {
        context.set("isClickFocus", false)
      },
      setItemHasTabStop({ context }) {
        context.set("itemHasTabStop", true)
      },
      clearItemHasTabStop({ context }) {
        context.set("itemHasTabStop", false)
      },
      setFocusedValue({ context, event }) {
        context.set("focusedValue", event.value)
      },
      clearFocusedValue({ context }) {
        context.set("focusedValue", null)
      },
      setValue({ context, event, prop }) {
        ensureProps(event, ["value"])
        let next = context.get("value")
        if (isArray(event.value)) {
          next = event.value
        } else if (prop("multiple")) {
          next = addOrRemove(next, event.value)
          if (!next.length && !prop("deselectable")) return
        } else {
          const isSelected = isEqual(next, [event.value])
          next = isSelected && prop("deselectable") ? [] : [event.value]
        }
        context.set("value", next)
      },
      focusNextToggle({ context, scope, prop, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const focusedValue = context.get("focusedValue")
          if (!focusedValue) return
          dom.focusItem(scope, dom.getNextEl(scope, focusedValue, prop("loopFocus")))
        })
      },
      focusPrevToggle({ context, scope, prop, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const focusedValue = context.get("focusedValue")
          if (!focusedValue) return
          dom.focusItem(scope, dom.getPrevEl(scope, focusedValue, prop("loopFocus")))
        })
      },
      focusEntryToggle({ scope, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.focusItem(scope, dom.getEntryEl(scope))
        })
      },
      focusFirstToggle({ scope, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.focusItem(scope, dom.getFirstEl(scope))
        })
      },
      focusLastToggle({ scope, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.focusItem(scope, dom.getLastEl(scope))
        })
      },
      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },
    },

    effects: {
      trackItemMutations({ scope, send }) {
        const root = dom.getRootEl(scope)
        if (!root) return
        return itemObserver.observe(root, () => send({ type: "ITEMS.MUTATE" }))
      },

      trackFocusRecovery({ scope }) {
        return trackFocusRecovery(() => dom.getRootEl(scope), {
          getItemEls: () => dom.getElements(scope),
        })
      },
    },
  },
})
