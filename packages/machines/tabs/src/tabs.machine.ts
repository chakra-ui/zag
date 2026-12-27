import { setup } from "@zag-js/core"
import {
  addDomEvent,
  AnimationFrame,
  getFocusables,
  isAnchorElement,
  isFocusOutside,
  isScrollable,
  raf,
  resizeObserverBorderBox,
  scrollToNearest,
} from "@zag-js/dom-query"
import type { Rect } from "@zag-js/types"
import { callAll, isEqual } from "@zag-js/utils"
import * as dom from "./tabs.dom"
import type { TabsSchema } from "./tabs.types"

const { createMachine } = setup<TabsSchema>()

export const machine = createMachine({
  props({ props }) {
    return {
      dir: "ltr",
      orientation: "horizontal",
      activationMode: "automatic",
      loopFocus: true,
      composite: true,
      defaultValue: null,
      ...props,
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable }) {
    return {
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value) {
          prop("onValueChange")?.({ value: value! })
        },
      })),
      focusedValue: bindable(() => ({
        defaultValue: prop("value") || prop("defaultValue"),
        sync: true,
        onChange(value) {
          prop("onFocusChange")?.({ focusedValue: value! })
        },
      })),
      ssr: bindable(() => ({ defaultValue: true })),
      indicatorRect: bindable<Rect | null>(() => ({
        defaultValue: null,
      })),
      animateIndicator: bindable<boolean>(() => ({
        defaultValue: false,
      })),
    }
  },

  refs() {
    return {
      indicatorCleanup: null,
      prevValue: null,
      focusFrame: AnimationFrame.create(),
      revealFrame: AnimationFrame.create(),
    }
  },

  watch({ context, prop, track, action }) {
    track([() => context.get("value")], () => {
      action(["syncIndicatorAnimation", "syncIndicatorRect", "syncTabIndex", "revealSelectedTab"])
    })
    track([() => prop("dir"), () => prop("orientation")], () => {
      action(["syncIndicatorRect"])
    })
  },

  on: {
    SET_VALUE: {
      actions: ["setValue"],
    },
    CLEAR_VALUE: {
      actions: ["clearValue"],
    },
    SET_INDICATOR_RECT: {
      actions: ["setIndicatorRect"],
    },
    SYNC_TAB_INDEX: {
      actions: ["syncTabIndex"],
    },
    INDICATOR_TRANSITION_END: {
      actions: ["clearIndicatorAnimation"],
    },
  },

  entry: ["syncPrevValue", "syncIndicatorRect", "syncTabIndex", "syncSsr", "revealSelectedTab"],

  exit: ["cleanupObserver", "cancelFocusFrame", "cancelRevealFrame"],

  states: {
    idle: {
      on: {
        TAB_FOCUS: {
          target: "focused",
          actions: ["setFocusedValue"],
        },
        TAB_CLICK: {
          target: "focused",
          actions: ["setFocusedValue", "setValue", "requestNavigation"],
        },
      },
    },
    focused: {
      exit: ["cancelFocusFrame"],
      on: {
        TAB_CLICK: {
          actions: ["setFocusedValue", "setValue", "requestNavigation"],
        },
        ARROW_PREV: [
          {
            guard: "selectOnFocus",
            actions: ["focusPrevTab", "selectFocusedTab"],
          },
          {
            actions: ["focusPrevTab"],
          },
        ],
        ARROW_NEXT: [
          {
            guard: "selectOnFocus",
            actions: ["focusNextTab", "selectFocusedTab"],
          },
          {
            actions: ["focusNextTab"],
          },
        ],
        HOME: [
          {
            guard: "selectOnFocus",
            actions: ["focusFirstTab", "selectFocusedTab"],
          },
          {
            actions: ["focusFirstTab"],
          },
        ],
        END: [
          {
            guard: "selectOnFocus",
            actions: ["focusLastTab", "selectFocusedTab"],
          },
          {
            actions: ["focusLastTab"],
          },
        ],
        TAB_FOCUS: {
          actions: ["setFocusedValue"],
        },
        TAB_BLUR: {
          target: "idle",
          actions: ["clearFocusedValue"],
        },
      },
    },
  },

  implementations: {
    guards: {
      selectOnFocus: ({ prop }) => prop("activationMode") === "automatic",
    },

    actions: {
      selectFocusedTab({ context, prop, event, scope }) {
        raf(() => {
          const focusedValue = context.get("focusedValue")
          if (!focusedValue) return
          const nullable = prop("deselectable") && context.get("value") === focusedValue
          const value = nullable ? null : focusedValue
          if (context.get("value") === value) return

          if (event.src === "keyboard") {
            const triggerEl = dom.getTriggerEl(scope, focusedValue)
            if (isAnchorElement(triggerEl) && prop("navigate") !== null) {
              triggerEl.click()
              return
            }
          }

          context.set("value", value)
        })
      },
      setFocusedValue({ context, event, flush }) {
        if (event.value == null) return
        flush(() => {
          context.set("focusedValue", event.value)
        })
      },
      clearFocusedValue({ context }) {
        context.set("focusedValue", null)
      },
      setValue({ context, event, prop }) {
        const nullable = event.type === "TAB_CLICK" && prop("deselectable") && context.get("value") === event.value
        context.set("value", nullable ? null : event.value)
      },
      clearValue({ context }) {
        context.set("value", null)
      },

      focusFirstTab({ scope, refs }) {
        const focusedEl = scope.getActiveElement()
        const listEl = dom.getListEl(scope)
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, [listEl])) return
          dom.getFirstTriggerEl(scope)?.focus()
        })
      },

      focusLastTab({ scope, refs }) {
        const focusedEl = scope.getActiveElement()
        const listEl = dom.getListEl(scope)
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, [listEl])) return
          dom.getLastTriggerEl(scope)?.focus()
        })
      },

      focusNextTab({ context, prop, scope, event, refs }) {
        const focusedValue = event.value ?? context.get("focusedValue")
        if (!focusedValue) return

        const triggerEl = dom.getNextTriggerEl(scope, {
          value: focusedValue,
          loopFocus: prop("loopFocus"),
        })

        const focusedEl = scope.getActiveElement()
        const listEl = dom.getListEl(scope)
        refs.get("focusFrame").request(() => {
          if (prop("composite")) {
            const activeEl = scope.getActiveElement()
            if (activeEl !== focusedEl && isFocusOutside(activeEl, [listEl])) return
            triggerEl?.focus()
          } else if (triggerEl?.dataset.value != null) {
            context.set("focusedValue", triggerEl.dataset.value)
          }
        })
      },

      focusPrevTab({ context, prop, scope, event, refs }) {
        const focusedValue = event.value ?? context.get("focusedValue")
        if (!focusedValue) return

        const triggerEl = dom.getPrevTriggerEl(scope, {
          value: focusedValue,
          loopFocus: prop("loopFocus"),
        })

        const focusedEl = scope.getActiveElement()
        const listEl = dom.getListEl(scope)
        refs.get("focusFrame").request(() => {
          if (prop("composite")) {
            const activeEl = scope.getActiveElement()
            if (activeEl !== focusedEl && isFocusOutside(activeEl, [listEl])) return
            triggerEl?.focus()
          } else if (triggerEl?.dataset.value != null) {
            context.set("focusedValue", triggerEl.dataset.value)
          }
        })
      },

      syncTabIndex({ context, scope }) {
        raf(() => {
          const value = context.get("value")
          if (!value) return

          const contentEl = dom.getContentEl(scope, value)
          if (!contentEl) return

          const focusables = getFocusables(contentEl)
          if (focusables.length > 0) {
            contentEl.removeAttribute("tabindex")
          } else {
            contentEl.setAttribute("tabindex", "0")
          }
        })
      },
      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },
      revealSelectedTab({ context, scope, refs }) {
        refs.get("revealFrame").request(() => {
          const triggerEl = dom.getTriggerEl(scope, context.get("value"))
          const listEl = dom.getListEl(scope)
          if (!triggerEl || !listEl || !isScrollable(listEl)) return
          scrollToNearest(triggerEl, { rootEl: listEl })
        })
      },
      cancelRevealFrame({ refs }) {
        refs.get("revealFrame").cancel()
      },
      cleanupObserver({ refs }) {
        const cleanup = refs.get("indicatorCleanup")
        if (cleanup) cleanup()
      },
      setIndicatorRect({ context, event, scope }) {
        const value = event.id ?? context.get("value")

        const indicatorEl = dom.getIndicatorEl(scope)
        if (!indicatorEl) return

        if (!value) return

        const triggerEl = dom.getTriggerEl(scope, value)
        if (!triggerEl) return

        context.set("indicatorRect", dom.getRectByValue(scope, value))
      },
      syncSsr({ context }) {
        context.set("ssr", false)
      },
      syncPrevValue({ context, refs }) {
        refs.set("prevValue", context.get("value"))
      },
      syncIndicatorAnimation({ context, refs }) {
        const prevValue = refs.get("prevValue")
        const nextValue = context.get("value")
        const animate = prevValue != null && nextValue != null && prevValue !== nextValue
        context.set("animateIndicator", animate)
        refs.set("prevValue", nextValue)
      },
      clearIndicatorAnimation({ context }) {
        context.set("animateIndicator", false)
      },
      syncIndicatorRect({ context, refs, scope }) {
        const cleanup = refs.get("indicatorCleanup")
        if (cleanup) cleanup()

        const indicatorEl = dom.getIndicatorEl(scope)
        if (!indicatorEl) return

        const exec = () => {
          const triggerEl = dom.getTriggerEl(scope, context.get("value"))
          if (!triggerEl) return
          const rect = dom.getOffsetRect(triggerEl)
          context.set("indicatorRect", (prev) => (isEqual(prev, rect) ? prev : rect))
        }
        exec()

        // Every trigger, so one shown or enabled later still moves the indicator
        const triggerEls = dom.getTriggerEls(scope)
        const listEl = dom.getListEl(scope)
        const indicatorCleanup = callAll(
          ...triggerEls.map((el) => resizeObserverBorderBox.observe(el, exec)),
          ...(listEl
            ? [resizeObserverBorderBox.observe(listEl, exec), addDomEvent(listEl, "scroll", exec, { passive: true })]
            : []),
        )

        refs.set("indicatorCleanup", indicatorCleanup)
      },
      requestNavigation({ event, prop, scope }) {
        const navigate = prop("navigate")
        if (!navigate || event.value == null) return

        const node = dom.getTriggerEl(scope, event.value)
        if (!isAnchorElement(node)) return

        navigate({ value: event.value, node, href: node.href })
      },
    },
  },
})
