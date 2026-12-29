import { setup } from "@zag-js/core"
import { addDomEvent, AnimationFrame, isAnchorElement, isFocusOutside, whenNode } from "@zag-js/dom-query"
import { getFocusables } from "@zag-js/dom-query/tabbable"
import { createSharedMutationObserver, resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import { isScrollable, scrollToNearest } from "@zag-js/dom-query/scroll"
import { trackFocusRecovery } from "@zag-js/dom-query/popup"
import type { Rect } from "@zag-js/types"
import { isEqual } from "@zag-js/utils/object"
import { callAll } from "@zag-js/utils/functions"
import * as dom from "./tabs.dom"
import type { Params } from "@zag-js/core"
import type { ActivationDirection } from "@zag-js/types"
import type { TabsSchema, ValueChangeReason } from "./tabs.types"

const triggerObserver = /* @__PURE__ */ createSharedMutationObserver({
  childList: true,
  subtree: true,
  attributeFilter: ["disabled"],
})

const { createMachine } = setup<TabsSchema>()

export const machine = createMachine({
  props({ props }) {
    return {
      dir: "ltr",
      orientation: "horizontal",
      activationMode: "automatic",
      loopFocus: true,
      defaultValue: null,
      ...props,
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable, scope, getEvent }) {
    return {
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value, prevValue) {
          const activationDirection = dom.getActivationDirection(scope, prevValue ?? null, value, prop("orientation"))
          const reason = getEvent().src as ValueChangeReason | undefined
          prop("onValueChange")?.({ value, activationDirection, reason })
        },
      })),
      focusedValue: bindable(() => ({
        defaultValue: prop("value") || prop("defaultValue"),
        sync: true,
        onChange(value) {
          prop("onFocusChange")?.({ focusedValue: value })
        },
      })),
      ssr: bindable(() => ({ defaultValue: true })),
      previewValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      indicatorRect: bindable<Rect | null>(() => ({
        defaultValue: null,
      })),
      indicatorInstant: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      tabStopValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      hasFocusableContent: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      activationDirection: bindable<ActivationDirection>(() => ({
        defaultValue: "none",
      })),
    }
  },

  refs({ prop }) {
    return {
      previousValue: prop("value") ?? prop("defaultValue") ?? null,
      indicatorCleanup: null,
      indicatorFrame: AnimationFrame.create(),
      focusFrame: AnimationFrame.create(),
      selectFrame: AnimationFrame.create(),
      tabIndexFrame: AnimationFrame.create(),
      directionFrame: AnimationFrame.create(),
      revealFrame: AnimationFrame.create(),
      revealPending: false,
    }
  },

  // Measured during render so panels see the direction on their first frame
  computed: {
    activationDirection({ context, refs, scope, prop }) {
      const value = context.get("value")
      const previousValue = refs.get("previousValue")
      const activationDirection = context.get("activationDirection")
      if (value === previousValue) return activationDirection
      return dom.getActivationDirection(scope, previousValue, value, prop("orientation"))
    },
    indicatorValue({ context, prop }) {
      const previewValue = context.get("previewValue")
      return prop("previewOnHover") && previewValue != null ? previewValue : context.get("value")
    },
  },

  watch({ context, prop, track, action, computed }) {
    track([() => context.get("value")], () => {
      action(["setActivationDirection", "syncTabIndex", "syncTabStopValue", "revealSelectedTab"])
    })
    track([() => computed("indicatorValue")], () => {
      action(["syncIndicatorRect"])
    })
    track([() => prop("previewOnHover")], () => {
      action(["clearPreviewValue"])
    })
    track([() => prop("dir"), () => prop("orientation")], () => {
      action(["snapIndicator", "syncIndicatorRect"])
    })
  },

  on: {
    "TRIGGER.FOCUS": {
      target: "focused",
      actions: ["setFocusedValue"],
    },
    "TRIGGER.CLICK": {
      target: "focused",
      actions: ["setFocusedValue", "toggleValue", "requestNavigation"],
    },
    "TRIGGERS.CHANGE": {
      actions: ["syncTabStopValue", "syncIndicatorRect", "revealPendingTab"],
    },
    "VALUE.SET": {
      actions: ["setValue"],
    },
    "VALUE.STEP": [{ guard: "isVirtualFocus", target: "focused", actions: ["stepValue"] }, { actions: ["stepValue"] }],
    "TRIGGER.POINTER_MOVE": {
      actions: ["setPreviewValue"],
    },
    "LIST.POINTER_LEAVE": {
      actions: ["clearPreviewValue"],
    },
    "INDICATOR.SET": {
      actions: ["setIndicatorRect"],
    },
    "INDICATOR.RESIZE": [
      // A running selection transition retargets to the new rect instead of snapping
      {
        guard: "isIndicatorTransitioning",
        actions: ["setResizedIndicatorRect"],
      },
      { actions: ["snapIndicator", "setResizedIndicatorRect"] },
    ],
    "CONTENT.SYNC": {
      actions: ["syncTabIndex"],
    },
  },

  effects: ["trackTriggers", "trackFocusRecovery"],

  entry: ["syncIndicatorRect", "syncTabIndex", "syncTabStopValue", "syncSsr", "revealSelectedTab"],

  exit: ["cleanupObserver", "cancelFrames"],

  states: {
    idle: {},
    focused: {
      exit: ["cancelFocusFrame"],
      on: {
        "FOCUS.MOVE": [
          {
            guard: "selectOnFocus",
            actions: ["moveFocus", "selectFocusedTab"],
          },
          { actions: ["moveFocus"] },
        ],
        "TRIGGER.BLUR": {
          target: "idle",
          actions: ["clearFocusedValue"],
        },
      },
    },
  },

  implementations: {
    guards: {
      selectOnFocus: ({ prop }) => prop("activationMode") === "automatic",
      isIndicatorTransitioning: ({ event }) => !!event.transitioning,
      isVirtualFocus: ({ prop }) => !!prop("virtualFocus"),
    },

    actions: {
      selectFocusedTab({ context, prop, event, scope, refs, send }) {
        refs.get("selectFrame").request(() => {
          const value = context.get("focusedValue")
          if (!value || context.get("value") === value) return

          if (event.src === "keyboard") {
            const triggerEl = dom.getTriggerEl(scope, value)
            if (isAnchorElement(triggerEl) && prop("navigate") !== null) {
              triggerEl.click()
              return
            }
          }

          // Sent so the change carries its reason; the frame runs after focus events
          send({ type: "VALUE.SET", value, src: "keyboard" })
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
      setValue({ context, event }) {
        context.set("value", event.value)
      },
      toggleValue({ context, event, prop }) {
        const deselect = prop("deselectable") && context.get("value") === event.value
        context.set("value", deselect ? null : event.value)
      },
      syncTabStopValue({ context, scope }) {
        const selectedEl = dom.getTriggerEl(scope, context.get("value"))
        const reachable = selectedEl != null && !selectedEl.hasAttribute("disabled")
        context.set("tabStopValue", reachable ? null : (dom.getFirstTriggerEl(scope)?.dataset.value ?? null))
      },

      moveFocus(params) {
        const { context, prop, scope, event } = params
        const focusedValue = context.get("focusedValue")
        focusTrigger(params, () => {
          if (event.to === "first") return dom.getFirstTriggerEl(scope)
          if (event.to === "last") return dom.getLastTriggerEl(scope)
          if (!focusedValue) return null
          return dom.getSiblingTriggerEl(scope, focusedValue, event.to === "next" ? 1 : -1, prop("loopFocus"))
        })
      },

      stepValue({ context, prop, scope, event }) {
        const triggerEl = dom.getSiblingTriggerEl(
          scope,
          event.from ?? context.get("value"),
          event.step,
          prop("loopFocus"),
        )
        const value = triggerEl?.dataset.value
        if (value == null) return
        context.set("value", value)
        if (prop("virtualFocus")) context.set("focusedValue", value)
      },

      setActivationDirection({ refs, computed, context, scope, prop }) {
        const previousValue = refs.get("previousValue")
        const value = context.get("value")
        context.set("activationDirection", computed("activationDirection"))
        refs.set("previousValue", value)

        // A tab added and selected in the same update may not be rendered yet
        if (value == null || dom.getTriggerEl(scope, value)) return
        refs.get("directionFrame").request(() => {
          context.set(
            "activationDirection",
            dom.getActivationDirection(scope, previousValue, value, prop("orientation")),
          )
        })
      },

      syncTabIndex({ context, scope, refs }) {
        refs.get("tabIndexFrame").request(() => {
          const contentEl = dom.getContentEl(scope, context.get("value") ?? "")
          context.set("hasFocusableContent", contentEl != null && getFocusables(contentEl).length > 0)
        })
      },
      revealSelectedTab(params) {
        scrollToSelectedTab(params)
      },
      // The selected tab rendered after it was selected, like a tab added and selected at once
      revealPendingTab(params) {
        if (params.refs.get("revealPending")) scrollToSelectedTab(params)
      },
      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },
      cancelFrames({ context, refs }) {
        refs.get("focusFrame").cancel()
        refs.get("indicatorFrame").cancel()
        context.set("indicatorInstant", false)
        refs.get("selectFrame").cancel()
        refs.get("tabIndexFrame").cancel()
        refs.get("directionFrame").cancel()
        refs.get("revealFrame").cancel()
      },
      cleanupObserver({ refs }) {
        const cleanup = refs.get("indicatorCleanup")
        if (cleanup) cleanup()
      },
      setPreviewValue({ context, event, prop }) {
        if (!prop("previewOnHover") || event.pointerType === "touch") return
        context.set("previewValue", event.value)
      },
      clearPreviewValue({ context }) {
        context.set("previewValue", null)
      },
      setIndicatorRect({ context, event, scope, computed }) {
        if (!dom.getIndicatorEl(scope)) return
        const triggerEl = dom.getTriggerEl(scope, event.value ?? computed("indicatorValue"))
        if (!triggerEl) return
        context.set("indicatorRect", dom.getTriggerRect(scope, triggerEl))
      },
      syncSsr({ context }) {
        context.set("ssr", false)
      },
      snapIndicator({ context, refs }) {
        snapIndicator({ context, refs })
      },
      setResizedIndicatorRect({ context, event }) {
        context.set("indicatorRect", event.rect)
      },
      syncIndicatorRect({ context, refs, scope, send, computed }) {
        const cleanup = refs.get("indicatorCleanup")
        if (cleanup) cleanup()

        const indicatorEl = dom.getIndicatorEl(scope)
        if (!indicatorEl) return

        const getRect = () => {
          const triggerEl = dom.getTriggerEl(scope, computed("indicatorValue"))
          return triggerEl ? dom.getTriggerRect(scope, triggerEl) : null
        }

        const rect = getRect()
        if (computed("indicatorValue") == null) context.set("indicatorRect", null)
        if (rect) {
          // Nothing to slide from: first placement, or the indicator was hidden
          if (isRectEmpty(context.get("indicatorRect"))) snapIndicator({ context, refs })
          context.set("indicatorRect", (prev) => (isEqual(prev, rect) ? prev : rect))
        }

        // Observers fire once on observe; only report real changes
        const onResize = () => {
          const rect = getRect()
          if (!rect || isEqual(context.get("indicatorRect"), rect)) return
          send({
            type: "INDICATOR.RESIZE",
            rect,
            transitioning: indicatorEl.getAnimations?.().length > 0,
          })
        }

        // Every trigger, so one shown or enabled later still moves the indicator
        const triggerEls = dom.getTriggerEls(scope)
        const listEl = dom.getListEl(scope)
        const indicatorCleanup = callAll(
          ...triggerEls.map((el) => resizeObserverBorderBox.observe(el, onResize)),
          ...(listEl
            ? [
                resizeObserverBorderBox.observe(listEl, onResize),
                addDomEvent(listEl, "scroll", onResize, { passive: true }),
              ]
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

    effects: {
      trackTriggers({ scope, send }) {
        return whenNode(
          () => dom.getListEl(scope),
          (el) => triggerObserver.observe(el, () => send({ type: "TRIGGERS.CHANGE" })),
        )
      },

      trackFocusRecovery({ scope, context, prop }) {
        return trackFocusRecovery(() => dom.getListEl(scope), {
          getItemEls: () => dom.getElements(scope),
          getFallbackEls({ nearestEls }) {
            if (prop("activationMode") === "manual") return nearestEls
            // Focus selects here, so a neighbor would replace the tab the app selected
            return [dom.getTriggerEl(scope, context.get("value")), ...nearestEls]
          },
        })
      },
    },
  },
})

function focusTrigger(params: Params<TabsSchema>, getTriggerEl: () => HTMLElement | null | undefined) {
  const { context, prop, refs, scope } = params
  const focusedEl = scope.getActiveElement()
  const listEl = dom.getListEl(scope)
  refs.get("focusFrame").request(() => {
    const triggerEl = getTriggerEl()
    if (!prop("virtualFocus")) {
      const activeEl = scope.getActiveElement()
      if (activeEl !== focusedEl && isFocusOutside(activeEl, [listEl])) return
      triggerEl?.focus()
      return
    }
    if (triggerEl?.dataset.value != null) context.set("focusedValue", triggerEl.dataset.value)
  })
}

// Scrolls the list, never the page, so the selected tab is fully in view
function scrollToSelectedTab({ context, scope, refs }: Pick<Params<TabsSchema>, "context" | "scope" | "refs">) {
  refs.get("revealFrame").request(() => {
    const value = context.get("value")
    const triggerEl = dom.getTriggerEl(scope, value)
    refs.set("revealPending", value != null && !triggerEl)

    const listEl = dom.getListEl(scope)
    // Style first, so a list that can't scroll, like most, reads no layout
    if (!triggerEl || !listEl || !isScrollable(listEl)) return
    scrollToNearest(triggerEl, { rootEl: listEl })
  })
}

// Clear after two frames so the style recalc always sees `data-instant`
function snapIndicator({ context, refs }: Pick<Params<TabsSchema>, "context" | "refs">) {
  const frame = refs.get("indicatorFrame")
  context.set("indicatorInstant", true)
  frame.request(() => frame.request(() => context.set("indicatorInstant", false)))
}

const isRectEmpty = (rect: Rect | null) => rect == null || (rect.width === 0 && rect.height === 0)
