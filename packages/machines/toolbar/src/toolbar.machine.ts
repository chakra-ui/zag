import { createGuards, createMachine } from "@zag-js/core"
import { AnimationFrame } from "@zag-js/dom-query"
import { createSharedMutationObserver } from "@zag-js/dom-query/observe"
import { trackFocusRecovery } from "@zag-js/dom-query/popup"
import * as dom from "./toolbar.dom"
import type { ToolbarSchema } from "./toolbar.types"

const { and, not } = createGuards<ToolbarSchema>()

const itemObserver = /* @__PURE__ */ createSharedMutationObserver({
  childList: true,
  subtree: true,
  attributeFilter: ["disabled", "data-disabled", "data-toolbar-value"],
})

export const machine = createMachine<ToolbarSchema>({
  props({ props }) {
    return {
      orientation: "horizontal",
      loopFocus: true,
      ...props,
    }
  },

  initialState() {
    return "idle"
  },

  refs() {
    return {
      focusFrame: AnimationFrame.create(),
    }
  },

  effects: ["trackItemMutations", "trackFocusRecovery"],

  exit: ["cancelFocusFrame"],

  context({ bindable }) {
    return {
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

  on: {
    "ROOT.MOUSE_DOWN": {
      actions: ["setClickFocus"],
    },
    "ROOT.BLUR": {
      actions: ["clearClickFocus"],
    },
    // A nested composite's own item took focus, and with it the tab stop
    "DESCENDANT.FOCUS": {
      target: "focused",
      actions: ["setItemHasTabStop", "clearFocusedValue"],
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
          actions: ["focusFirstItem", "setItemHasTabStop", "clearClickFocus"],
        },
        "ITEM.FOCUS": {
          target: "focused",
          actions: ["setFocusedValue", "setItemHasTabStop"],
        },
      },
    },

    focused: {
      on: {
        "ROOT.FOCUS": {
          guard: not("isClickFocus"),
          actions: ["focusFirstItem", "clearClickFocus"],
        },
        "ITEM.FOCUS": {
          actions: ["setFocusedValue", "setItemHasTabStop"],
        },
        "ITEM.FOCUS_NEXT": {
          actions: ["focusNextItem"],
        },
        "ITEM.FOCUS_PREV": {
          actions: ["focusPrevItem"],
        },
        "ITEM.FOCUS_FIRST": {
          actions: ["focusFirstItem"],
        },
        "ITEM.FOCUS_LAST": {
          actions: ["focusLastItem"],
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
        if (focusedValue == null) return dom.hasFocusableItem(scope)
        return dom.getItemEl(scope, focusedValue) != null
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
      focusNextItem({ scope, prop, refs }) {
        const before = scope.getActiveElement()
        refs.get("focusFrame").request(() => {
          if (scope.getActiveElement() !== before) return
          dom.focusItem(scope, dom.getNextEl(scope, prop("loopFocus")))
        })
      },
      focusPrevItem({ scope, prop, refs }) {
        const before = scope.getActiveElement()
        refs.get("focusFrame").request(() => {
          if (scope.getActiveElement() !== before) return
          dom.focusItem(scope, dom.getPrevEl(scope, prop("loopFocus")))
        })
      },
      focusFirstItem({ scope, refs }) {
        const before = scope.getActiveElement()
        refs.get("focusFrame").request(() => {
          if (scope.getActiveElement() !== before) return
          dom.focusItem(scope, dom.getFirstEl(scope))
        })
      },
      focusLastItem({ scope, refs }) {
        const before = scope.getActiveElement()
        refs.get("focusFrame").request(() => {
          if (scope.getActiveElement() !== before) return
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
