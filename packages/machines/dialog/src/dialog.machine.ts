import { inertOutside } from "@zag-js/dom-query/inert"
import { createMachine } from "@zag-js/core"
import { getDismissReason, trackDismissableElement, type LayerSnapshot } from "@zag-js/dom-query/dismissable"
import { AnimationFrame, getInitialFocus, isFocusOutside, raf } from "@zag-js/dom-query"
import { trapFocus } from "@zag-js/dom-query/focus-trap"
import { lockScroll } from "@zag-js/dom-query/scroll-lock"
import * as dom from "./dialog.dom"
import type { DialogSchema, OpenChangeReason } from "./dialog.types"

export const machine = createMachine<DialogSchema>({
  props({ props, scope }) {
    const alertDialog = props.role === "alertdialog"
    const initialFocusEl = alertDialog ? () => dom.getCloseTriggerEl(scope) : undefined
    const modal = props.modal ?? true
    return {
      role: "dialog",
      modal,
      closeOnInteractOutside: modal !== false && !alertDialog,
      closeOnEscape: true,
      restoreFocus: true,
      initialFocusEl,
      ...props,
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
      rendered: bindable<{ title: boolean; description: boolean }>(() => ({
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

  refs() {
    return {
      returnFocusEl: null,
      returnFocusFrame: AnimationFrame.create(),
      initialFocusFrame: AnimationFrame.create(),
      renderedFrame: AnimationFrame.create(),
    }
  },

  exit: ["cancelFrames"],

  watch({ track, action, prop }) {
    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
  },

  states: {
    open: {
      entry: ["checkRenderedElements", "setReturnFocusEl", "setInitialFocus"],
      effects: ["trackDismissableElement", "hideContentBelow", "trapFocus", "preventScroll"],
      exit: ["cancelInitialFocus"],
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
            actions: ["invokeOnClose", "setFinalFocus"],
          },
        ],
        "TRIGGER_VALUE.SET": {
          actions: ["setTriggerValue"],
        },
      },
    },

    closed: {
      on: {
        "CONTROLLED.OPEN": {
          target: "open",
        },
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen", "setTriggerValue"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen", "setTriggerValue"],
          },
        ],
        TOGGLE: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen", "setTriggerValue"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen", "setTriggerValue"],
          },
        ],
        "TRIGGER_VALUE.SET": {
          actions: ["setTriggerValue"],
        },
      },
    },
  },

  implementations: {
    guards: {
      isOpenControlled: ({ prop }) => prop("open") != undefined,
    },

    effects: {
      trackDismissableElement({ scope, send, prop, context, watchEffect }) {
        // pointerBlocking is read at setup, so `modal` has to re-run this
        return watchEffect([() => prop("modal")], () => {
          const getContentEl = () => dom.getContentEl(scope)
          let restoreFocus = true
          return trackDismissableElement(getContentEl, {
            type: "dialog",
            defer: true,
            getRootNode: scope.getRootNode,
            pointerBlocking: prop("modal") === true,
            onLayerChange(layer) {
              context.set("layer", layer)
            },
            exclude: [dom.getTriggerEl(scope), ...dom.getTriggerEls(scope)].filter(Boolean) as HTMLElement[],
            onInteractOutside(event) {
              prop("onInteractOutside")?.(event)
              if (!prop("closeOnInteractOutside")) {
                event.preventDefault()
              }
              // Keep focus on what the user pressed outside
              restoreFocus = !(event.detail.focusable || event.detail.contextmenu)
            },
            persistentElements: prop("persistentElements"),
            onFocusOutside: prop("onFocusOutside"),
            onPointerDownOutside: prop("onPointerDownOutside"),
            onRequestDismiss: prop("onRequestDismiss"),
            onEscapeKeyDown(event) {
              prop("onEscapeKeyDown")?.(event)
              if (!prop("closeOnEscape")) {
                event.preventDefault()
              }
            },
            onDismiss(event) {
              send({ type: "CLOSE", src: getDismissReason(event), restoreFocus })
            },
          })
        })
      },

      preventScroll({ scope, prop, watchEffect }) {
        return watchEffect([() => prop("modal")], () => {
          if (prop("modal") !== true) return
          return lockScroll(scope.getDoc())
        })
      },

      trapFocus({ scope, prop, context, watchEffect }) {
        return watchEffect([() => prop("modal")], () => {
          if (prop("modal") === false) return

          const contentEl = () => dom.getContentEl(scope)
          const destroy = trapFocus(contentEl, {
            preventScroll: true,
            returnFocusOnDeactivate: !!prop("restoreFocus"),
            initialFocus: () => {
              const el = getInitialFocus({ root: dom.getContentEl(scope), getInitialEl: prop("initialFocusEl") })
              return el === false && prop("modal") === true ? dom.getContentEl(scope) : el
            },
            setReturnFocus: (el) =>
              dom.getReturnFocusEl(scope, {
                finalFocusEl: prop("finalFocusEl"),
                triggerValue: context.get("triggerValue"),
              }) ?? el,
            getShadowRoot: true,
          })

          return () => destroy({ returnFocus: !!prop("restoreFocus") })
        })
      },

      hideContentBelow({ scope, prop, watchEffect }) {
        return watchEffect([() => prop("modal")], () => {
          if (prop("modal") !== true) return
          const getElements = () => [
            dom.getContentEl(scope),
            ...(prop("persistentElements") ?? []).map((getEl) => getEl() as HTMLElement | null),
          ]
          return inertOutside(getElements, { defer: true })
        })
      },
    },

    actions: {
      setReturnFocusEl({ refs, scope }) {
        // Read on the next frame, like a focus trap, so an opener that closes (e.g. a menu) has restored focus first
        refs.get("returnFocusFrame").request(() => refs.set("returnFocusEl", scope.getActiveElement()))
      },

      setFinalFocus({ event, prop, refs, scope, context }) {
        // A focus trap returns focus on its own
        if (prop("modal") !== false || !prop("restoreFocus")) return
        const restoreFocus = event.restoreFocus ?? event.previousEvent?.restoreFocus
        if (restoreFocus === false) return

        const contentEl = dom.getContentEl(scope)
        const returnFocusEl =
          dom.getReturnFocusEl(scope, {
            finalFocusEl: prop("finalFocusEl"),
            triggerValue: context.get("triggerValue"),
          }) ?? refs.get("returnFocusEl")

        // not cancelled on exit: restore must still run if the dialog unmounts on close
        raf(() => {
          // Don't take focus back from an element the user moved to
          if (isFocusOutside(scope.getActiveElement(), [contentEl])) return
          returnFocusEl?.focus({ preventScroll: true })
        })
      },

      setInitialFocus({ prop, scope, refs }) {
        if (prop("modal") !== false) return
        refs.get("initialFocusFrame").request(() => {
          const element = getInitialFocus({
            root: dom.getContentEl(scope),
            getInitialEl: prop("initialFocusEl"),
          })
          if (!element) return
          element.focus({ preventScroll: true })
        })
      },

      checkRenderedElements({ context, scope, refs }) {
        refs.get("renderedFrame").request(() => {
          context.set("rendered", {
            title: !!dom.getTitleEl(scope),
            description: !!dom.getDescriptionEl(scope),
          })
        })
      },

      cancelInitialFocus({ refs }) {
        refs.get("initialFocusFrame").cancel()
      },

      cancelFrames({ refs }) {
        refs.get("returnFocusFrame").cancel()
        refs.get("initialFocusFrame").cancel()
        refs.get("renderedFrame").cancel()
      },

      invokeOnClose({ prop, event }) {
        prop("onOpenChange")?.({ open: false, reason: getOpenChangeReason(event) })
      },

      invokeOnOpen({ prop, event }) {
        prop("onOpenChange")?.({ open: true, reason: getOpenChangeReason(event) })
      },

      setTriggerValue({ context, event }) {
        if (event.value === undefined) return
        context.set("triggerValue", event.value)
      },

      toggleVisibility({ prop, send, event }) {
        send({
          type: prop("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
          previousEvent: event,
        })
      },
    },
  },
})

function getOpenChangeReason(event: DialogSchema["event"]) {
  return event.src as OpenChangeReason | undefined
}
