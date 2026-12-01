import { createMachine, type Params } from "@zag-js/core"
import {
  AnimationFrame,
  contains,
  getPopupActivationDirection,
  waitForAnimationEnd,
  proxyTabFocus,
  raf,
} from "@zag-js/dom-query"
import type { LayerSnapshot } from "@zag-js/dom-query/dismissable"
import { resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import { trackPopup } from "@zag-js/dom-query/popup"
import { getPlacement } from "@zag-js/popper"
import * as dom from "./popover.dom"
import { getViewportSizeStyle, type ViewportSize } from "./popover.style"
import type { PopupActivationDirection } from "@zag-js/types"
import type { InstantType, OpenChangeReason, Placement, PopoverSchema } from "./popover.types"

export const machine = createMachine<PopoverSchema>({
  props({ props }) {
    return {
      closeOnInteractOutside: true,
      closeOnEscape: true,
      modal: false,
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
      layer: bindable<LayerSnapshot | null>(() => ({
        defaultValue: null,
      })),
      currentPlacement: bindable<Placement | undefined>(() => ({
        defaultValue: undefined,
      })),
      renderedElements: bindable<{ title: boolean; description: boolean; viewport: boolean }>(() => ({
        defaultValue: { title: true, description: true, viewport: false },
      })),
      triggerValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultTriggerValue") ?? null,
        value: prop("triggerValue"),
        onChange(value) {
          const onTriggerValueChange = prop("onTriggerValueChange")
          if (!onTriggerValueChange) return
          const triggerElement = dom.getTriggerEl(scope, value)
          onTriggerValueChange({ value, triggerElement })
        },
      })),
      activationDirection: bindable<PopupActivationDirection | null>(() => ({
        defaultValue: null,
      })),
      previousTriggerValue: bindable<string | null>(() => ({ defaultValue: null })),
      instant: bindable<InstantType>(() => ({
        defaultValue: null,
      })),
      transitioning: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      viewportSize: bindable<{ width: number; height: number } | null>(() => ({
        defaultValue: null,
      })),
    }
  },

  refs() {
    return {
      renderedFrame: AnimationFrame.create(),
      cancelTriggerSwitch: null,
      awaitingViewportSize: false,
    }
  },

  watch({ track, prop, action }) {
    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
  },

  entry: ["checkRenderedElements"],

  exit: ["cancelFrames"],

  states: {
    closed: {
      on: {
        "TRIGGER_VALUE.SET": {
          actions: ["setTriggerValue"],
        },
        "CONTROLLED.OPEN": {
          target: "open",
        },
        TOGGLE: [
          {
            guard: "isOpenControlled",
            actions: ["setInstant", "invokeOnOpen", "setTriggerValue"],
          },
          {
            target: "open",
            actions: ["setInstant", "invokeOnOpen", "setTriggerValue"],
          },
        ],
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["setInstant", "invokeOnOpen", "setTriggerValue"],
          },
          {
            target: "open",
            actions: ["setInstant", "invokeOnOpen", "setTriggerValue"],
          },
        ],
      },
    },

    open: {
      entry: ["checkRenderedElements"],
      exit: ["endTriggerSwitch", "clearActivationDirection"],
      effects: ["trackPopup", "trackPositioning", "trackViewportSize", "proxyTabFocus"],
      on: {
        "CONTROLLED.CLOSE": {
          target: "closed",
        },
        CLOSE: [
          {
            guard: "isOpenControlled",
            actions: ["setInstant", "invokeOnClose"],
          },
          {
            target: "closed",
            actions: ["setInstant", "invokeOnClose"],
          },
        ],
        TOGGLE: [
          {
            guard: "isOpenControlled",
            actions: ["setInstant", "invokeOnClose"],
          },
          {
            target: "closed",
            actions: ["setInstant", "invokeOnClose"],
          },
        ],
        "POSITIONING.SET": {
          actions: ["reposition"],
        },
        "TRIGGER_VALUE.SET": {
          guard: "isNewTriggerValue",
          actions: [
            "setActivationDirection",
            "setPreviousTriggerValue",
            "setTriggerValue",
            "startTriggerSwitch",
            "reposition",
          ],
        },
        "TRIGGER_SWITCH.END": {
          actions: ["endTriggerSwitch", "setTriggerChangeInstant"],
        },
      },
    },
  },

  implementations: {
    guards: {
      isOpenControlled: ({ prop }) => prop("open") != undefined,
      isNewTriggerValue: ({ context, event }) => event.value !== context.get("triggerValue"),
    },
    effects: {
      trackPositioning({ context, prop, scope, refs }) {
        context.set("currentPlacement", prop("positioning").placement)
        const anchorEl = dom.getAnchorEl(scope)
        const getPositionerEl = () => dom.getPositionerEl(scope)
        const getTriggerEl = () => anchorEl ?? dom.getTriggerEl(scope, context.get("triggerValue"))
        const positioning = prop("positioning")
        return getPlacement(getTriggerEl, getPositionerEl, {
          getArrowElement: () => dom.getArrowEl(scope),
          ...positioning,
          updatePosition(data) {
            if (refs.get("awaitingViewportSize")) return
            return positioning.updatePosition ? positioning.updatePosition(data) : data.updatePosition()
          },
          defer: true,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },

      trackViewportSize(params) {
        const { context, scope, watchEffect } = params
        return watchEffect([() => context.get("triggerValue")], () => {
          const frame = AnimationFrame.create()
          const stopObserving = raf(() => {
            const contentEl = dom.getContentEl(scope, context.get("triggerValue"))
            if (!dom.getViewportEl(scope) || !contentEl) return

            return resizeObserverBorderBox.observe(contentEl, (entry) => {
              const [{ inlineSize, blockSize }] = entry.borderBoxSize
              frame.request(() => setViewportSize(params, { width: inlineSize, height: blockSize }))
            })
          })
          return () => {
            stopObserving()
            frame.cancel()
          }
        })
      },

      trackPopup({ send, prop, scope, context, watchEffect }) {
        return watchEffect([() => prop("modal"), () => context.get("triggerValue")], () => {
          const triggerValue = context.get("triggerValue")
          return trackPopup(
            () => dom.getContentEl(scope, triggerValue),
            () => {
              const initialFocusEl = prop("initialFocusEl")
              const finalFocusEl = prop("finalFocusEl")
              return {
                type: "popover",
                modal: prop("modal"),
                id: scope.id,
                parentId: prop("parentId"),
                getOpeningElement: () => dom.getTriggerEl(scope, triggerValue),
                getRootNode: scope.getRootNode,
                getLayerEl: () => dom.getLayerEl(scope, triggerValue),
                getTriggerEls: () => dom.getTriggerEls(scope),
                persistentElements: [
                  () => dom.getTriggerEl(scope, triggerValue),
                  ...(prop("persistentElements") ?? []),
                ],
                closeOnEscape: prop("closeOnEscape"),
                closeOnInteractOutside: prop("closeOnInteractOutside"),
                initialFocusEl: initialFocusEl === false ? undefined : initialFocusEl,
                autoFocus: initialFocusEl !== false,
                restoreFocus: finalFocusEl !== false,
                getReturnFocusEl: () =>
                  (finalFocusEl || undefined)?.() ??
                  dom.getTriggerEl(scope, triggerValue) ??
                  dom.getTriggerEls(scope)[0],
                onEscapeKeyDown: prop("onEscapeKeyDown"),
                onInteractOutside: prop("onInteractOutside"),
                onPointerDownOutside: prop("onPointerDownOutside"),
                onFocusOutside: prop("onFocusOutside"),
                onRequestDismiss: prop("onRequestDismiss"),
                onLayerChange: (layer) => context.set("layer", layer),
                onDismiss: ({ reason, event }) =>
                  send({ type: "CLOSE", src: reason, instant: getDismissInstant(event) }),
              }
            },
          )
        })
      },
      proxyTabFocus({ prop, scope, context, watchEffect }) {
        return watchEffect([() => prop("modal"), () => context.get("triggerValue")], () => {
          if (prop("modal") !== false) return
          const getContentEl = () => dom.getContentEl(scope, context.get("triggerValue"))
          let cleanup: VoidFunction | undefined
          const rafCleanup = raf(() => {
            const triggerEl = dom.getTriggerEl(scope, context.get("triggerValue"))
            const contentEl = getContentEl()
            // only proxy when content is portalled out of the trigger's subtree (else it traps focus)
            if (!triggerEl || !contentEl || contains(triggerEl.parentElement, contentEl)) return
            cleanup = proxyTabFocus(getContentEl, {
              triggerElement: triggerEl,
              getShadowRoot: true,
              onFocus(el) {
                el.focus({ preventScroll: true })
              },
            })
          })
          return () => {
            rafCleanup()
            cleanup?.()
          }
        })
      },
    },

    actions: {
      reposition({ event, prop, scope, context, refs }) {
        if (refs.get("awaitingViewportSize")) return
        const anchorEl = dom.getAnchorEl(scope)
        const getPositionerEl = () => dom.getPositionerEl(scope)
        const getTriggerEl = () => anchorEl ?? dom.getTriggerEl(scope, context.get("triggerValue"))
        getPlacement(getTriggerEl, getPositionerEl, {
          getArrowElement: () => dom.getArrowEl(scope),
          ...prop("positioning"),
          ...event.options,
          defer: true,
          listeners: false,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },

      cancelFrames({ refs }) {
        refs.get("renderedFrame").cancel()
        refs.get("cancelTriggerSwitch")?.()
      },

      setActivationDirection({ context, event, scope }) {
        const fromEl = dom.getTriggerEl(scope, context.get("triggerValue"))
        const toEl = dom.getTriggerEl(scope, event.value)
        context.set("activationDirection", getPopupActivationDirection(fromEl, toEl))
      },

      clearActivationDirection({ context }) {
        context.set("activationDirection", null)
      },

      setPreviousTriggerValue({ context }) {
        context.set("previousTriggerValue", context.get("triggerValue"))
      },

      startTriggerSwitch({ context, refs, scope, send }) {
        refs.get("cancelTriggerSwitch")?.()
        context.set("transitioning", true)
        context.set("instant", null)
        const positionerEl = dom.getPositionerEl(scope)
        if (!positionerEl) return
        refs.set("awaitingViewportSize", !!dom.getViewportEl(scope))
        const cancel = waitForAnimationEnd(positionerEl, () => send({ type: "TRIGGER_SWITCH.END" }))
        refs.set("cancelTriggerSwitch", cancel)
      },

      endTriggerSwitch({ context, refs }) {
        context.set("previousTriggerValue", null)
        refs.get("cancelTriggerSwitch")?.()
        refs.set("cancelTriggerSwitch", null)
        refs.set("awaitingViewportSize", false)
        context.set("transitioning", false)
      },

      setInstant({ context, event }) {
        context.set("instant", event.instant ?? null)
      },
      setTriggerChangeInstant({ context }) {
        context.set("instant", "trigger-change")
      },
      setTriggerValue({ context, event }) {
        if (event.value === undefined) return
        context.set("triggerValue", event.value)
      },

      checkRenderedElements({ context, scope, refs }) {
        refs.get("renderedFrame").request(() => {
          context.set("renderedElements", {
            title: !!dom.getTitleEl(scope),
            description: !!dom.getDescriptionEl(scope),
            viewport: !!dom.getViewportEl(scope),
          })
        })
      },

      invokeOnOpen({ prop, flush, event }) {
        flush(() => {
          prop("onOpenChange")?.({ open: true, reason: getOpenChangeReason(event) })
        })
      },
      invokeOnClose({ prop, flush, event }) {
        flush(() => {
          prop("onOpenChange")?.({ open: false, reason: getOpenChangeReason(event) })
        })
      },
      toggleVisibility({ event, send, prop }) {
        send({ type: prop("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE", previousEvent: event })
      },
    },
  },
})

// Show the focus ring when closed from the keyboard; leave it to the browser otherwise
function setViewportSize(params: Params<PopoverSchema>, size: ViewportSize) {
  const { context, scope, refs, send } = params
  context.set("viewportSize", size)
  const positionerEl = dom.getPositionerEl(scope)
  for (const [key, value] of Object.entries(getViewportSizeStyle(size))) {
    positionerEl?.style.setProperty(key, value)
  }
  if (!refs.get("awaitingViewportSize")) return
  refs.set("awaitingViewportSize", false)
  send({ type: "POSITIONING.SET" })
}

function getOpenChangeReason(event: PopoverSchema["event"]) {
  return event.src as OpenChangeReason | undefined
}

function getDismissInstant(event: Event | undefined): InstantType {
  if (event?.type === "keydown") return "dismiss"
  if (event?.type === "focus.outside") return "focus"
  return null
}
