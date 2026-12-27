import { ariaHidden } from "@zag-js/aria-hidden"
import { createMachine } from "@zag-js/core"
import { trackDismissableElement } from "@zag-js/dismissable"
import {
  AnimationFrame,
  getInitialFocus,
  isFocusOutside,
  proxyTabFocus,
  returnFocusTo,
  trackRenderedParts,
} from "@zag-js/dom-query"
import { trapFocus } from "@zag-js/focus-trap"
import { getPlacement } from "@zag-js/popper"
import { preventBodyScroll } from "@zag-js/remove-scroll"
import * as dom from "./popover.dom"
import type { Placement, PopoverSchema } from "./popover.types"

export const machine = createMachine<PopoverSchema>({
  props({ props }) {
    return {
      closeOnInteractOutside: true,
      closeOnEscape: true,
      autoFocus: true,
      modal: false,
      portalled: true,
      restoreFocus: true,
      ...props,
      positioning: {
        placement: "bottom",
        ...props.positioning,
      },
    }
  },

  initialState({ prop }) {
    const open = prop("open") || prop("defaultOpen")
    return open ? "open" : "closed"
  },

  context({ bindable, prop, scope }) {
    return {
      currentPlacement: bindable<Placement | undefined>(() => ({
        defaultValue: undefined,
      })),
      renderedElements: bindable<{ title: boolean; description: boolean }>(() => ({
        defaultValue: { title: true, description: true },
      })),
      triggerValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultTriggerValue") ?? null,
        value: prop("triggerValue"),
        onChange(value) {
          const onTriggerValueChange = prop("onTriggerValueChange")
          if (!onTriggerValueChange) return
          const triggerElement = dom.getActiveTriggerEl(scope, value)
          onTriggerValueChange({ value, triggerElement })
        },
      })),
    }
  },

  computed: {
    currentPortalled: ({ prop }) => !!prop("modal") || !!prop("portalled"),
  },

  watch({ track, prop, action }) {
    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
  },

  refs() {
    return {
      renderedElementsFrame: AnimationFrame.create(),
      initialFocusFrame: AnimationFrame.create(),
      finalFocusFrame: AnimationFrame.create(),
    }
  },

  entry: ["checkRenderedElements"],
  exit: ["cancelRenderedElementsCheck", "cancelInitialFocus", "cancelFinalFocus"],

  on: {
    "TRIGGER_VALUE.SET": {
      actions: ["setTriggerValue", "reposition"],
    },
  },

  states: {
    closed: {
      exit: ["cancelFinalFocus"],
      on: {
        "CONTROLLED.OPEN": {
          target: "open",
          actions: ["setInitialFocus"],
        },
        TOGGLE: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen", "setTriggerValue"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen", "setTriggerValue", "setInitialFocus"],
          },
        ],
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen", "setTriggerValue"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen", "setTriggerValue", "setInitialFocus"],
          },
        ],
      },
    },

    open: {
      exit: ["cancelInitialFocus"],
      effects: [
        "trackRenderedElements",
        "trapFocus",
        "preventScroll",
        "hideContentBelow",
        "trackDismissableElement",
        "trackPositioning",
        "proxyTabFocus",
      ],
      on: {
        "CONTROLLED.CLOSE": {
          target: "closed",
          actions: ["setFinalFocus"],
        },
        CLOSE: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "closed",
            actions: ["invokeOnClose", "setFinalFocus"],
          },
        ],
        TOGGLE: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "closed",
            actions: ["invokeOnClose"],
          },
        ],
        "POSITIONING.SET": {
          actions: ["reposition"],
        },
      },
    },
  },

  implementations: {
    guards: {
      isOpenControlled: ({ prop }) => prop("open") != undefined,
    },
    effects: {
      trackRenderedElements({ context, scope }) {
        return trackRenderedParts({
          getContainerEl: () => dom.getContentEl(scope),
          getRootNode: () => scope.getRootNode(),
          parts: { title: () => dom.getTitleEl(scope), description: () => dom.getDescriptionEl(scope) },
          onChange: (rendered) => context.set("renderedElements", rendered),
        })
      },

      trackPositioning({ context, prop, scope }) {
        context.set("currentPlacement", prop("positioning").placement)
        const anchorEl = dom.getAnchorEl(scope)
        const getPositionerEl = () => dom.getPositionerEl(scope)
        const getTriggerEl = () => anchorEl ?? dom.getActiveTriggerEl(scope, context.get("triggerValue"))
        return getPlacement(getTriggerEl, getPositionerEl, {
          ...prop("positioning"),
          defer: true,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },

      trackDismissableElement({ send, prop, scope }) {
        const getContentEl = () => dom.getContentEl(scope)
        let restoreFocus = true
        return trackDismissableElement(getContentEl, {
          type: "popover",
          pointerBlocking: prop("modal"),
          exclude: [dom.getTriggerEl(scope), ...dom.getTriggerEls(scope)].filter(Boolean) as HTMLElement[],
          defer: true,
          getRootNode: scope.getRootNode,
          layerStyleTargets: [() => dom.getPositionerEl(scope)],
          onEscapeKeyDown(event) {
            prop("onEscapeKeyDown")?.(event)
            if (prop("closeOnEscape")) return
            event.preventDefault()
          },
          onInteractOutside(event) {
            prop("onInteractOutside")?.(event)
            if (event.defaultPrevented) return
            restoreFocus = !(event.detail.focusable || event.detail.contextmenu)
            if (!prop("closeOnInteractOutside")) {
              event.preventDefault()
            }
          },
          onPointerDownOutside: prop("onPointerDownOutside"),
          onFocusOutside: prop("onFocusOutside"),
          persistentElements: prop("persistentElements"),
          onRequestDismiss: prop("onRequestDismiss"),
          onDismiss(event) {
            send({ type: "CLOSE", src: "interact-outside", restoreFocus, focusVisible: event?.type === "keydown" })
          },
        })
      },

      proxyTabFocus({ prop, scope, context }) {
        if (prop("modal") || !prop("portalled")) return
        const getContentEl = () => dom.getContentEl(scope)
        return proxyTabFocus(getContentEl, {
          triggerElement: dom.getActiveTriggerEl(scope, context.get("triggerValue")),
          defer: true,
          getShadowRoot: true,
          onFocus(el) {
            el.focus({ preventScroll: true })
          },
        })
      },

      hideContentBelow({ prop, scope, context }) {
        if (!prop("modal")) return
        const getElements = () => [dom.getContentEl(scope), dom.getActiveTriggerEl(scope, context.get("triggerValue"))]
        return ariaHidden(getElements, { defer: true })
      },

      preventScroll({ prop, scope }) {
        if (!prop("modal")) return
        return preventBodyScroll(scope.getDoc())
      },

      trapFocus({ prop, scope, context }) {
        if (!prop("modal")) return
        const contentEl = () => dom.getContentEl(scope)
        return trapFocus(contentEl, {
          preventScroll: true,
          returnFocusOnDeactivate: !!prop("restoreFocus"),
          initialFocus: () =>
            getInitialFocus({
              root: dom.getContentEl(scope),
              getInitialEl: prop("initialFocusEl"),
              enabled: prop("autoFocus"),
            }),
          setReturnFocus: (el) => {
            const finalFocusEl = prop("finalFocusEl")?.()
            if (finalFocusEl) return finalFocusEl

            const triggerValue = context.get("triggerValue")
            if (triggerValue) {
              const activeTriggerEl = dom.getActiveTriggerEl(scope, triggerValue)
              if (activeTriggerEl) return activeTriggerEl
            }

            const fallbackTrigger = dom.getTriggerEls(scope)[0]
            if (fallbackTrigger) return fallbackTrigger

            return el
          },
          getShadowRoot: true,
          getRootNode: scope.getRootNode,
        })
      },
    },

    actions: {
      reposition({ event, prop, scope, context }) {
        const anchorEl = dom.getAnchorEl(scope)
        const getPositionerEl = () => dom.getPositionerEl(scope)
        const getTriggerEl = () => anchorEl ?? dom.getActiveTriggerEl(scope, context.get("triggerValue"))
        getPlacement(getTriggerEl, getPositionerEl, {
          ...prop("positioning"),
          ...event.options,
          defer: true,
          listeners: false,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },

      setTriggerValue({ context, event }) {
        if (event.value === undefined) return
        context.set("triggerValue", event.value)
      },

      checkRenderedElements({ context, scope, refs }) {
        refs.get("renderedElementsFrame").request(() => {
          context.set("renderedElements", {
            title: !!dom.getTitleEl(scope),
            description: !!dom.getDescriptionEl(scope),
          })
        })
      },

      cancelRenderedElementsCheck({ refs }) {
        refs.get("renderedElementsFrame").cancel()
      },

      cancelInitialFocus({ refs }) {
        refs.get("initialFocusFrame").cancel()
      },

      cancelFinalFocus({ refs }) {
        refs.get("finalFocusFrame").cancel()
      },

      setInitialFocus({ prop, scope, refs }) {
        // handoff to `trapFocus` activity for initial focus
        if (prop("modal")) return
        refs.get("initialFocusFrame").request(() => {
          const element = getInitialFocus({
            root: dom.getContentEl(scope),
            getInitialEl: prop("initialFocusEl"),
            enabled: prop("autoFocus"),
          })
          if (!element) return
          element.focus({ preventScroll: true })
        })
      },

      setFinalFocus({ event, prop, scope, context, refs }) {
        // skip if interact-outside says no restore (e.g. clicked a focusable element)
        const eventRestoreFocus = event.restoreFocus ?? event.previousEvent?.restoreFocus
        if (eventRestoreFocus != null && !eventRestoreFocus) return

        // skip if restoreFocus prop is false
        if (!prop("restoreFocus")) return

        const focusOptions = getReturnFocusOptions(event)
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getContentEl(scope), dom.getActiveTriggerEl(scope, context.get("triggerValue"))]

        refs.get("finalFocusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return

          // prefer finalFocusEl if provided
          const finalFocusEl = prop("finalFocusEl")?.()
          if (finalFocusEl) {
            returnFocusTo(finalFocusEl, focusOptions)
            return
          }

          const element = dom.getActiveTriggerEl(scope, context.get("triggerValue"))
          returnFocusTo(element, focusOptions)
        })
      },
      invokeOnOpen({ prop, flush }) {
        flush(() => {
          prop("onOpenChange")?.({ open: true })
        })
      },
      invokeOnClose({ prop, flush }) {
        flush(() => {
          prop("onOpenChange")?.({ open: false })
        })
      },
      toggleVisibility({ event, send, prop }) {
        send({ type: prop("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE", previousEvent: event })
      },
    },
  },
})

// Show the focus ring when closed from the keyboard; leave it to the browser otherwise
function getReturnFocusOptions(event: Record<string, any>): FocusOptions {
  const focusVisible = event.focusVisible ?? event.previousEvent?.focusVisible
  return focusVisible ? { preventScroll: true, focusVisible: true } : { preventScroll: true }
}
