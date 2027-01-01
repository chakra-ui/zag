import { createMachine } from "@zag-js/core"
import { AnimationFrame } from "@zag-js/dom-query"
import { isDismissedFromInside, type Dismissable, type LayerSnapshot } from "@zag-js/dom-query/dismissable"
import { trackPopup } from "@zag-js/dom-query/popup"
import * as dom from "./dialog.dom"
import type { DialogProps, DialogSchema, OpenChangeReason } from "./dialog.types"

export const machine = createMachine<DialogSchema>({
  props({ props, scope }) {
    const alertDialog = props.role === "alertdialog"
    const initialFocusEl = alertDialog ? () => dom.getCloseTriggerEl(scope) : undefined
    const modal = props.modal ?? true
    return {
      role: "dialog",
      modal,
      dismissable: getDefaultDismissable(props),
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
      triggerPointerType: null,
      openInteraction: null,
    }
  },

  exit: ["cancelFrames"],

  watch({ track, action, prop }) {
    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
  },

  on: {
    "TRIGGER_VALUE.SET": {
      actions: ["setTriggerValue"],
    },
  },

  states: {
    open: {
      entry: ["checkRenderedElements"],
      exit: ["clearOpenInteraction"],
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
      },
    },
  },

  implementations: {
    guards: {
      isOpenControlled: ({ prop }) => prop("open") != undefined,
    },

    effects: {
      trackPopup({ scope, send, prop, context, watchEffect, refs }) {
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
              dismissable: prop("dismissable"),
              closeWatcher: true,
              initialFocusEl: prop("initialFocusEl"),
              getOpenInteraction: () => refs.get("openInteraction"),
              finalFocusEl:
                prop("finalFocusEl") === false
                  ? false
                  : () =>
                      dom.getReturnFocusEl(scope, {
                        finalFocusEl: prop("finalFocusEl") || undefined,
                        triggerValue: context.get("triggerValue"),
                      }),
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
        }, scope.getWin())
      },

      // The next open, maybe from a controlled prop, starts unknown
      clearOpenInteraction({ refs }) {
        refs.set("openInteraction", null)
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

// alert and non-modal dialogs ignore outside presses by default
function getDefaultDismissable(props: Partial<DialogProps>): Dismissable {
  const closesOnOutside = props.modal !== false && props.role !== "alertdialog"
  return closesOnOutside ? true : isDismissedFromInside
}
