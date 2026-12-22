import type { Service } from "@zag-js/core"
import { getDismissableLayerAttrs, getDismissableLayerStyle } from "@zag-js/dom-query/dismissable"
import { dataAttr, isElementDisabled } from "@zag-js/dom-query"
import { getClickInteraction } from "@zag-js/dom-query/popup"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { parts } from "./dialog.anatomy"
import * as dom from "./dialog.dom"
import type {
  BackdropState,
  ContentState,
  DialogApi,
  DialogSchema,
  PositionerState,
  TriggerProps,
  TriggerState,
} from "./dialog.types"

export function connect<T extends PropTypes>(
  service: Service<DialogSchema>,
  normalize: NormalizeProps<T>,
): DialogApi<T> {
  const { state, send, context, prop, scope, refs } = service
  const ariaLabel = prop("aria-label")
  const open = state.matches("open")
  const triggerValue = context.get("triggerValue")
  const layer = context.get("layer")

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getTriggerState(props: TriggerProps = {}): TriggerState {
    const { value } = props
    const current = value == null ? false : triggerValue === value
    return { value, current, open: value == null ? open : open && current, disabled: !!props.disabled }
  }

  function getBackdropState(): BackdropState {
    return { open, nested: !!layer?.nested, hasNested: !!layer?.hasNested }
  }

  function getPositionerState(): PositionerState {
    return { nested: !!layer?.nested, hasNested: !!layer?.hasNested }
  }

  function getContentState(): ContentState {
    return { open, modal: prop("modal"), nested: !!layer?.nested, hasNested: !!layer?.hasNested }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    open,
    modal: prop("modal"),
    setOpen(nextOpen, reason = "script") {
      send({ type: nextOpen ? "OPEN" : "CLOSE", src: reason, replaces: "open" })
    },

    triggerValue,
    setTriggerValue(value) {
      send({ type: "TRIGGER_VALUE.SET", value })
    },

    getTriggerState,
    getTriggerProps(props = {}) {
      const { value } = props
      const triggerState = getTriggerState(props)
      const { current } = triggerState
      return normalize.button({
        ...parts.trigger.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getTriggerId(scope, value),
        "data-value": value,
        "aria-haspopup": "dialog",
        type: "button",
        "aria-expanded": triggerState.open,
        "data-state": open ? "open" : "closed",
        "aria-controls": dom.getContentId(scope),
        "data-current": dataAttr(current),
        disabled: triggerState.disabled || undefined,
        "data-disabled": dataAttr(triggerState.disabled),
        onPointerDown(event) {
          refs.set("triggerPointerType", event.pointerType)
        },
        onClick(event) {
          if (event.defaultPrevented) return
          if (isElementDisabled(event.currentTarget)) return
          refs.set("openInteraction", getClickInteraction(event, refs.get("triggerPointerType")))
          refs.set("triggerPointerType", null)
          const shouldSwitch = open && value != null && !current
          send({ type: shouldSwitch ? "TRIGGER_VALUE.SET" : "TOGGLE", value, src: "trigger-click" })
        },
      })
    },

    getBackdropState,
    getBackdropProps() {
      const backdropState = getBackdropState()
      return normalize.element({
        ...parts.backdrop.attrs(scope.id),
        dir: prop("dir"),
        hidden: !backdropState.open,
        "data-state": backdropState.open ? "open" : "closed",
        ...getDismissableLayerAttrs(layer),
        style: getDismissableLayerStyle(layer),
      })
    },

    getPositionerState,
    getPositionerProps() {
      return normalize.element({
        ...parts.positioner.attrs(scope.id),
        dir: prop("dir"),
        ...getDismissableLayerAttrs(layer),
        style: {
          ...getDismissableLayerStyle(layer),
          pointerEvents: !open || prop("modal") !== true ? "none" : undefined,
        },
      })
    },

    getContentState,
    getContentProps() {
      const rendered = context.get("rendered")
      const contentState = getContentState()
      return normalize.element({
        ...parts.content.attrs(scope.id),
        dir: prop("dir"),
        role: prop("role"),
        hidden: !contentState.open,
        id: dom.getContentId(scope),
        tabIndex: -1,
        "data-state": contentState.open ? "open" : "closed",
        "aria-modal": contentState.modal === true,
        "aria-label": ariaLabel || undefined,
        "aria-labelledby": ariaLabel || !rendered.title ? undefined : dom.getTitleId(scope),
        "aria-describedby": rendered.description ? dom.getDescriptionId(scope) : undefined,
        ...getDismissableLayerAttrs(layer),
        style: getDismissableLayerStyle(layer, { pointerEvents: true }),
      })
    },

    getTitleProps() {
      return normalize.element({
        ...parts.title.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getTitleId(scope),
      })
    },

    getDescriptionProps() {
      return normalize.element({
        ...parts.description.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getDescriptionId(scope),
      })
    },

    getCloseTriggerProps() {
      return normalize.button({
        ...parts.closeTrigger.attrs(scope.id),
        dir: prop("dir"),
        type: "button",
        onClick(event) {
          if (event.defaultPrevented) return
          event.stopPropagation()
          send({ type: "CLOSE", src: "close-trigger" })
        },
      })
    },
  }
}
