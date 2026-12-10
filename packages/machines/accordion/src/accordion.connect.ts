import { dataAttr, isSafari } from "@zag-js/dom-query"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import type { Service } from "@zag-js/core"
import { parts } from "./accordion.anatomy"
import * as dom from "./accordion.dom"
import type { AccordionApi, AccordionSchema, ItemProps, ItemState, ValueChangeReason } from "./accordion.types"

export function connect<T extends PropTypes>(
  service: Service<AccordionSchema>,
  normalize: NormalizeProps<T>,
): AccordionApi<T> {
  const { send, context, prop, scope } = service

  const focusedValue = context.get("focusedValue")
  const value = context.get("value")
  const multiple = prop("multiple")

  function setValue(value: string[], reason: ValueChangeReason = "script") {
    let nextValue = value
    if (!multiple && nextValue.length > 1) {
      nextValue = [nextValue[0]]
    }
    send({ type: "VALUE.SET", value: nextValue, src: reason })
  }

  function getItemState(props: ItemProps): ItemState {
    return {
      expanded: value.includes(props.value),
      focused: focusedValue === props.value,
      disabled: Boolean(props.disabled || prop("disabled")),
    }
  }

  return {
    focusedValue,
    value,
    setValue,
    getItemState,

    getRootProps() {
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        "data-orientation": prop("orientation"),
      })
    },

    getItemProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.item.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getItemId(scope, props.value),
        "data-state": itemState.expanded ? "open" : "closed",
        "data-focus": dataAttr(itemState.focused),
        "data-disabled": dataAttr(itemState.disabled),
        "data-orientation": prop("orientation"),
      })
    },

    getItemContentProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemContent.attrs(scope.id),
        dir: prop("dir"),
        role: "region",
        id: dom.getItemContentId(scope, props.value),
        "aria-labelledby": dom.getItemTriggerId(scope, props.value),
        "data-value": props.value,
        hidden: itemState.expanded ? false : prop("hiddenUntilFound") ? "until-found" : true,
        "data-state": itemState.expanded ? "open" : "closed",
        "data-disabled": dataAttr(itemState.disabled),
        "data-focus": dataAttr(itemState.focused),
        "data-orientation": prop("orientation"),
      })
    },

    getItemIndicatorProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemIndicator.attrs(scope.id),
        dir: prop("dir"),
        "aria-hidden": true,
        "data-state": itemState.expanded ? "open" : "closed",
        "data-disabled": dataAttr(itemState.disabled),
        "data-focus": dataAttr(itemState.focused),
        "data-orientation": prop("orientation"),
      })
    },

    getItemHeaderProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemHeader.attrs(scope.id),
        dir: prop("dir"),
        "data-state": itemState.expanded ? "open" : "closed",
        "data-focus": dataAttr(itemState.focused),
        "data-disabled": dataAttr(itemState.disabled),
        "data-orientation": prop("orientation"),
      })
    },

    getItemTriggerProps(props) {
      const { value } = props
      const itemState = getItemState(props)

      return normalize.button({
        ...parts.itemTrigger.attrs(scope.id),
        type: "button",
        dir: prop("dir"),
        id: dom.getItemTriggerId(scope, value),
        "data-value": value,
        "aria-controls": dom.getItemContentId(scope, value),
        "data-controls": dom.getItemContentId(scope, value),
        "aria-expanded": itemState.expanded,
        disabled: itemState.disabled,
        "data-orientation": prop("orientation"),
        "data-state": itemState.expanded ? "open" : "closed",
        "data-focus": dataAttr(itemState.focused),
        onFocus() {
          if (itemState.disabled) return
          send({ type: "TRIGGER.FOCUS", value })
        },
        onBlur() {
          if (itemState.disabled) return
          send({ type: "TRIGGER.BLUR" })
        },
        onClick(event) {
          if (itemState.disabled) return
          if (isSafari()) {
            event.currentTarget.focus()
          }
          send({ type: "TRIGGER.CLICK", value, src: "trigger-click" })
        },
      })
    },
  }
}
