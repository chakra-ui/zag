import { createGuards, createMachine } from "@zag-js/core"
import { AnimationFrame, isFocusOutside } from "@zag-js/dom-query"
import { createSharedMutationObserver } from "@zag-js/dom-query/observe"
import { addOrRemove } from "@zag-js/utils/array"
import { isEqual } from "@zag-js/utils/object"
import { isArray, ensureProps } from "@zag-js/utils/guard"
import * as dom from "./toggle-group.dom"
import type { ToggleGroupSchema } from "./toggle-group.types"

const { not } = createGuards<ToggleGroupSchema>()

const itemObserver = /* @__PURE__ */ createSharedMutationObserver({
  childList: true,
  subtree: true,
  attributeFilter: ["disabled", "data-disabled"],
})

export const machine = createMachine<ToggleGroupSchema>({
  props({ props }) {
    return {
      defaultValue: [],
      orientation: "horizontal",
      rovingFocus: true,
      loopFocus: true,
      deselectable: true,
      ...props,
    }
  },

  initialState() {
    return "idle"
  },

  effects: ["trackItemMutations"],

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
      hasInteracted: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      isClickFocus: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      isWithinToolbar: bindable<boolean>(() => ({
        defaultValue: false,
      })),
    }
  },

  computed: {
    currentLoopFocus: ({ context, prop }) => prop("loopFocus") && !context.get("isWithinToolbar"),
  },

  refs() {
    return {
      focusFrame: AnimationFrame.create(),
    }
  },

  entry: ["checkIfWithinToolbar"],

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
    "ITEMS.CHANGE": {
      actions: ["syncHasInteracted"],
    },
  },

  states: {
    // Active only before the first successful focus — the root then permanently cedes its tabindex.
    idle: {
      on: {
        "ROOT.FOCUS": {
          target: "focused",
          guard: not("isClickFocus"),
          actions: ["focusEntryToggle", "setHasInteracted", "clearClickFocus"],
        },
        "TOGGLE.FOCUS": {
          target: "focused",
          actions: ["setFocusedValue", "setHasInteracted"],
        },
      },
    },

    focused: {
      exit: ["cancelFocusFrame"],
      on: {
        "ROOT.BLUR": [
          {
            // The toolbar now holds the only tab stop
            guard: "isFocusWithinToolbar",
            actions: ["clearClickFocus", "cancelFocusFrame", "clearFocusedValue"],
          },
          {
            actions: ["clearClickFocus", "cancelFocusFrame"],
          },
        ],
        "ROOT.FOCUS": {
          guard: not("isClickFocus"),
          actions: ["focusEntryToggle", "clearClickFocus"],
        },
        "TOGGLE.FOCUS": {
          actions: ["setFocusedValue"],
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
      isFocusWithinToolbar: ({ event }) => !!event.withinToolbar,
    },

    actions: {
      setClickFocus({ context }) {
        context.set("isClickFocus", true)
      },
      clearClickFocus({ context }) {
        context.set("isClickFocus", false)
      },
      setHasInteracted({ context }) {
        context.set("hasInteracted", true)
      },
      syncHasInteracted({ context, scope }) {
        if (!context.get("hasInteracted")) return
        if (dom.hasFocusableItem(scope)) return
        context.set("hasInteracted", false)
        context.set("focusedValue", null)
      },
      checkIfWithinToolbar({ context, scope }) {
        const closestToolbar = dom.getRootEl(scope)?.closest("[role=toolbar]")
        context.set("isWithinToolbar", !!closestToolbar)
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
      focusNextToggle({ context, scope, computed, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const focusedValue = context.get("focusedValue")
          if (!focusedValue) return
          const id = dom.getItemId(scope, focusedValue)
          dom.focusItem(scope, dom.getNextEl(scope, id, computed("currentLoopFocus")))
        })
      },
      focusPrevToggle({ context, scope, computed, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const focusedValue = context.get("focusedValue")
          if (!focusedValue) return
          const id = dom.getItemId(scope, focusedValue)
          dom.focusItem(scope, dom.getPrevEl(scope, id, computed("currentLoopFocus")))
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
        return itemObserver.observe(root, () => send({ type: "ITEMS.CHANGE" }))
      },
    },
  },
})
