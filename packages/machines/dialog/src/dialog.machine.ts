import { createMachine } from "@zag-js/core"
import { AnimationFrame } from "@zag-js/dom-query"
import type { LayerSnapshot } from "@zag-js/dom-query/dismissable"
import { trackPopup } from "@zag-js/dom-query/popup"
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
      entry: ["checkRenderedElements"],
      effects: ["trackPopup"],
      on: {
        "CONTROLLED.CLOSE": {
          target: "closed",
        },
        CLOSE: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "closed",
            actions: ["invokeOnClose"],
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
      trackPopup({ scope, send, prop, context, watchEffect }) {
        return watchEffect([() => prop("modal")], () =>
          trackPopup(
            () => dom.getContentEl(scope),
            () => ({
              type: "dialog",
              modal: prop("modal"),
              id: scope.id,
              parentId: prop("parentId"),
              getOpeningElement: () =>
                dom.getActiveTriggerEl(scope, context.get("triggerValue")) ?? dom.getTriggerEl(scope),
              getRootNode: scope.getRootNode,
              getTriggerEls: () => [dom.getTriggerEl(scope), ...dom.getTriggerEls(scope)],
              persistentElements: prop("persistentElements"),
              closeOnEscape: prop("closeOnEscape"),
              closeOnInteractOutside: prop("closeOnInteractOutside"),
              initialFocusEl: prop("initialFocusEl"),
              finalFocusEl:
                prop("restoreFocus") === false
                  ? false
                  : () =>
                      dom.getReturnFocusEl(scope, {
                        finalFocusEl: prop("finalFocusEl"),
                        triggerValue: context.get("triggerValue"),
                      }),
              onEscapeKeyDown: prop("onEscapeKeyDown"),
              onInteractOutside: prop("onInteractOutside"),
              onPointerDownOutside: prop("onPointerDownOutside"),
              onFocusOutside: prop("onFocusOutside"),
              onRequestDismiss: prop("onRequestDismiss"),
              onLayerChange: (layer) => context.set("layer", layer),
              onDismiss: ({ reason }) => send({ type: "CLOSE", src: reason }),
            }),
          ),
        )
      },
    },

    actions: {
      checkRenderedElements({ context, scope, refs }) {
        refs.get("renderedFrame").request(() => {
          context.set("rendered", {
            title: !!dom.getTitleEl(scope),
            description: !!dom.getDescriptionEl(scope),
          })
        })
      },

      cancelFrames({ refs }) {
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
