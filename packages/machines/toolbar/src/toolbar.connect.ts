import { ariaAttr, contains, dataAttr, getEventKey, getEventTarget, isInputElement } from "@zag-js/dom-query"
import { isCaretAtEnd, isCaretAtStart } from "@zag-js/dom-query/caret"
import { getFocusTarget } from "@zag-js/dom-query/tabbable"
import type { EventKeyMap, NormalizeProps, Orientation, PropTypes } from "@zag-js/types"
import { parts } from "./toolbar.anatomy"
import * as dom from "./toolbar.dom"
import type { ItemProps, ItemState, ToolbarApi, ToolbarService } from "./toolbar.types"

export function connect<T extends PropTypes>(service: ToolbarService, normalize: NormalizeProps<T>): ToolbarApi<T> {
  const { context, send, prop, scope } = service

  const orientation = prop("orientation")
  const isHorizontal = orientation === "horizontal"
  const rootDisabled = !!prop("disabled")

  function getItemState(props: ItemProps): ItemState {
    return {
      disabled: Boolean(props.disabled || rootDisabled),
      focusableWhenDisabled: props.focusableWhenDisabled ?? true,
      focused: context.get("focusedValue") === props.value,
      orientation,
    }
  }

  function getNavKeyMap(): EventKeyMap {
    const map: EventKeyMap = {
      Home() {
        send({ type: "ITEM.FOCUS_FIRST" })
      },
      End() {
        send({ type: "ITEM.FOCUS_LAST" })
      },
    }
    if (isHorizontal) {
      map.ArrowRight = () => send({ type: "ITEM.FOCUS_NEXT" })
      map.ArrowLeft = () => send({ type: "ITEM.FOCUS_PREV" })
    } else {
      map.ArrowDown = () => send({ type: "ITEM.FOCUS_NEXT" })
      map.ArrowUp = () => send({ type: "ITEM.FOCUS_PREV" })
    }
    return map
  }

  return {
    disabled: rootDisabled,
    focusedValue: context.get("focusedValue"),
    orientation,

    focus(value) {
      dom.focusItem(scope, dom.getItemEl(scope, value))
    },

    getItemState,

    getRootProps() {
      return normalize.element({
        ...parts.root.attrs(scope.id),
        id: dom.getRootId(scope),
        role: "toolbar",
        dir: prop("dir"),
        "aria-orientation": orientation,
        "data-orientation": orientation,
        "aria-disabled": ariaAttr(rootDisabled),
        "data-disabled": dataAttr(rootDisabled),
        tabIndex: context.get("itemHasTabStop") ? -1 : 0,
        style: { outline: "none" },
        onMouseDown(event) {
          const root = event.currentTarget
          const target = getEventTarget<HTMLElement>(event)
          if (contains(root, target) && getFocusTarget(root, target) === root) {
            event.preventDefault()
            return
          }
          send({ type: "ROOT.MOUSE_DOWN" })
        },
        onFocus(event) {
          const target = getEventTarget<HTMLElement>(event)
          if (event.currentTarget !== target) {
            if (!contains(event.currentTarget, target) || dom.isItemEl(scope, target)) return
            send({ type: "DESCENDANT.FOCUS" })
            return
          }
          if (context.get("isClickFocus")) return
          send({ type: "ROOT.FOCUS" })
        },
        onBlur(event) {
          const relatedTarget = event.relatedTarget as HTMLElement | null
          if (contains(event.currentTarget, relatedTarget)) return
          send({ type: "ROOT.BLUR" })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          const target = getEventTarget<HTMLElement>(event)
          if (!contains(event.currentTarget, target)) return

          const key = getEventKey(event, { dir: prop("dir"), orientation })
          if (isTextField(target) && keepsCaretKey(target, key, event.shiftKey, orientation)) return

          const exec = getNavKeyMap()[key]
          if (!exec) return
          exec(event)
          event.preventDefault()
        },
      })
    },

    getGroupProps(props) {
      return normalize.element({
        ...parts.group.attrs(scope.id),
        id: dom.getGroupId(scope, props.value),
        role: "group",
        dir: prop("dir"),
        "aria-disabled": ariaAttr(!!props.disabled),
        "data-disabled": dataAttr(!!props.disabled),
        "data-orientation": orientation,
      })
    },

    getSeparatorProps() {
      const separatorOrientation = isHorizontal ? "vertical" : "horizontal"
      return normalize.element({
        ...parts.separator.attrs(scope.id),
        role: "separator",
        dir: prop("dir"),
        "aria-orientation": separatorOrientation,
        "data-orientation": separatorOrientation,
      })
    },

    getItemProps(props) {
      const itemState = getItemState(props)
      const isNativelyDisabled = itemState.disabled && !itemState.focusableWhenDisabled
      return normalize.button({
        ...parts.item.attrs(scope.id),
        "data-toolbar-value": props.value,
        type: "button",
        dir: prop("dir"),
        disabled: isNativelyDisabled || undefined,
        "aria-disabled": ariaAttr(itemState.disabled),
        "data-disabled": dataAttr(itemState.disabled),
        "data-focusable-when-disabled": dataAttr(itemState.disabled && itemState.focusableWhenDisabled),
        "data-orientation": orientation,
        tabIndex: isNativelyDisabled ? undefined : itemState.focused ? 0 : -1,
        onFocus() {
          send({ type: "ITEM.FOCUS", value: props.value })
        },
      })
    },

    getLinkProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.item.attrs(scope.id),
        "data-toolbar-value": props.value,
        dir: prop("dir"),
        "data-orientation": itemState.orientation,
        tabIndex: itemState.focused ? 0 : -1,
        onFocus() {
          send({ type: "ITEM.FOCUS", value: props.value })
        },
      })
    },

    getInputProps(props) {
      const itemState = getItemState(props)
      const isNativelyDisabled = itemState.disabled && !itemState.focusableWhenDisabled
      return normalize.input({
        ...parts.item.attrs(scope.id),
        "data-toolbar-value": props.value,
        dir: prop("dir"),
        disabled: isNativelyDisabled || undefined,
        readOnly: itemState.disabled && itemState.focusableWhenDisabled ? true : undefined,
        "aria-disabled": ariaAttr(itemState.disabled),
        "data-disabled": dataAttr(itemState.disabled),
        "data-focusable-when-disabled": dataAttr(itemState.disabled && itemState.focusableWhenDisabled),
        "data-orientation": orientation,
        tabIndex: isNativelyDisabled ? undefined : itemState.focused ? 0 : -1,
        onClick(event) {
          if (itemState.disabled) event.preventDefault()
        },
        onPointerDown(event) {
          if (itemState.disabled) event.preventDefault()
        },
        onFocus(event) {
          send({ type: "ITEM.FOCUS", value: props.value })
          event.currentTarget.select()
        },
      })
    },
  }
}

const TEXT_INPUT_TYPES = new Set(["text", "search", "url", "tel", "password", "email", "number"])

function isTextField(el: HTMLElement | null): el is HTMLInputElement | HTMLTextAreaElement {
  return (isInputElement(el) && TEXT_INPUT_TYPES.has(el.type)) || el?.localName === "textarea"
}

// A text field keeps Home, End, and the arrows until its caret reaches that edge
function keepsCaretKey(
  field: HTMLInputElement | HTMLTextAreaElement,
  key: string,
  shiftKey: boolean,
  orientation: Orientation,
) {
  if (key === "Home" || key === "End") return true

  const forward = orientation === "horizontal" ? "ArrowRight" : "ArrowDown"
  const backward = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp"
  if (key !== forward && key !== backward) return false

  if (shiftKey) return true
  // Email and number inputs hide their caret, so only an empty one lets the arrows through
  if (field.selectionStart == null) return field.value !== ""
  if (field.selectionStart !== field.selectionEnd) return true
  return key === forward ? !isCaretAtEnd(field) : !isCaretAtStart(field)
}
