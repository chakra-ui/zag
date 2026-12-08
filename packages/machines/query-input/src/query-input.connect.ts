import { ariaAttr, contains, dataAttr, getEventKey, isComposingEvent, isLeftClick } from "@zag-js/dom-query"
import { getDismissableLayerAttrs, getDismissableLayerStyle } from "@zag-js/dom-query/dismissable"
import { getInteractionModality } from "@zag-js/dom-query/focus-visible"
import { getPlacementDetails, getPlacementStyles } from "@zag-js/popper"
import type { EventKeyMap, NormalizeProps, PropTypes } from "@zag-js/types"
import { mergeWithDefault } from "@zag-js/utils/object"
import { parts } from "./query-input.anatomy"
import { isSelectable } from "./query-input.collection"
import * as dom from "./query-input.dom"
import { getItemType, isSameToken } from "./query-input.utils"
import { defaultTranslations } from "./query-input.translations"
import type {
  CollectionItem,
  ItemProps,
  ItemState,
  QueryInputApi,
  QueryInputService,
  TokenProps,
} from "./query-input.types"

export function connect<T extends PropTypes, V extends CollectionItem>(
  service: QueryInputService<V>,
  normalize: NormalizeProps<T>,
): QueryInputApi<T, V> {
  const { context, prop, state, send, scope, computed } = service

  const translations = mergeWithDefault(defaultTranslations, prop("translations"))
  const collection = prop("collection")

  const value = context.get("value")
  const tokens = computed("tokens")
  const activeToken = computed("activeToken")
  const highlightedValue = context.get("highlightedValue")
  const layer = context.get("layer")

  const disabled = !!prop("disabled") || context.get("fieldsetDisabled")
  const readOnly = !!prop("readOnly")
  const interactive = computed("interactive")
  const focused = state.hasTag("focused")
  const inline = !!prop("inline")
  // The list can empty a render before the machine closes: hide it then, or it flashes for a frame
  const open = inline || (state.hasTag("open") && (collection.size > 0 || !!prop("loading") || !!prop("showEmpty")))
  // Only an item that's shown: the value can be `""`, and a controlled highlight can outlive the popup
  const activeDescendant =
    open && highlightedValue != null && prop("collection").find(highlightedValue) != null
      ? dom.getItemId(scope, highlightedValue)
      : undefined
  const empty = value === ""

  // The token being typed is often invalid until it's finished, so it doesn't count yet
  const invalid =
    !!prop("invalid") || tokens.some((token) => token.invalid && !(focused && isSameToken(token, activeToken)))
  const loading = !!prop("loading")

  const currentPlacement = context.get("currentPlacement")
  const { side, align } = getPlacementDetails(currentPlacement)
  const popperStyles = getPlacementStyles({ ...prop("positioning"), placement: currentPlacement })

  function getItemState(props: ItemProps<V>): ItemState {
    const itemValue = collection.getItemValue(props.item) ?? ""
    return {
      value: itemValue,
      type: getItemType(props.item),
      disabled: collection.getItemDisabled(props.item),
      highlighted: highlightedValue === itemValue,
    }
  }

  function getTokenState(props: TokenProps) {
    const { token } = props
    return {
      active:
        activeToken === token || (!!activeToken && activeToken.start === token.start && activeToken.end === token.end),
      invalid: !!token.invalid,
    }
  }

  return {
    value,
    tokens,
    activeToken,
    empty,
    focused,
    open,
    invalid,
    loading,
    highlightedValue,
    collection,
    setValue(value) {
      send({ type: "VALUE.SET", value })
    },
    clear() {
      send({ type: "VALUE.CLEAR" })
    },
    focus() {
      send({ type: "FOCUS" })
    },
    submit() {
      send({ type: "SUBMIT" })
    },
    setOpen(open) {
      if (inline) return
      send({ type: "OPEN.SET", open })
    },
    setHighlightedValue(value) {
      send({ type: "HIGHLIGHTED_VALUE.SET", value })
    },
    requestSuggestions() {
      send({ type: "SUGGESTIONS.REQUEST" })
    },

    getTokenState,
    getItemState,

    getRootProps() {
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getRootId(scope),
        "data-state": open ? "open" : "closed",
        "data-focus": dataAttr(focused),
        "data-empty": dataAttr(empty),
        "data-invalid": dataAttr(invalid),
        "data-disabled": dataAttr(disabled),
        "data-readonly": dataAttr(readOnly),
      })
    },

    getLabelProps() {
      return normalize.label({
        ...parts.label.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getLabelId(scope),
        htmlFor: dom.getInputId(scope),
        "data-focus": dataAttr(focused),
        "data-invalid": dataAttr(invalid),
        "data-disabled": dataAttr(disabled),
        "data-required": dataAttr(prop("required")),
      })
    },

    getControlProps() {
      return normalize.element({
        ...parts.control.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getControlId(scope),
        "data-state": open ? "open" : "closed",
        "data-focus": dataAttr(focused),
        "data-empty": dataAttr(empty),
        "data-invalid": dataAttr(invalid),
        "data-disabled": dataAttr(disabled),
        onPointerDown(event) {
          if (!isLeftClick(event) || disabled) return
          // Clicks on the control's padding still put the caret in the input
          if (event.target !== event.currentTarget) return
          event.preventDefault()
          send({ type: "FOCUS" })
        },
      })
    },

    getInputProps() {
      return normalize.input({
        ...parts.input.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getInputId(scope),
        "aria-labelledby": prop("field")?.labelId,
        "aria-describedby": prop("field")?.ariaDescribedby,
        type: "text",
        role: "combobox",
        name: prop("name"),
        form: prop("form"),
        defaultValue: value,
        placeholder: prop("placeholder"),
        disabled,
        readOnly,
        required: prop("required"),
        autoFocus: prop("autoFocus"),
        autoComplete: "off",
        autoCorrect: "off",
        autoCapitalize: "none",
        spellCheck: "false",
        "aria-autocomplete": "list",
        "aria-expanded": open,
        "aria-controls": dom.getListId(scope),
        "aria-activedescendant": activeDescendant,
        "aria-invalid": ariaAttr(invalid),
        "data-invalid": dataAttr(invalid),
        "data-empty": dataAttr(empty),
        "data-state": open ? "open" : "closed",
        onFocus() {
          send({ type: "INPUT.FOCUS" })
        },
        onBlur(event) {
          // A tap can focus an item before its `click` lands
          const focusInContent = contains(dom.getContentEl(scope), event.relatedTarget)
          send({ type: "INPUT.BLUR", focusInContent })
        },
        onChange(event) {
          const inputEl = event.currentTarget
          send({ type: "INPUT.CHANGE", value: inputEl.value, caret: inputEl.selectionStart, src: "input-change" })
        },
        onKeyDown(event) {
          if (event.defaultPrevented || !interactive) return
          if (isComposingEvent(event)) return
          if (event.altKey || event.ctrlKey || event.metaKey) return

          const keyMap: EventKeyMap = {
            ArrowDown() {
              send({ type: "INPUT.ARROW_DOWN" })
            },
            ArrowUp() {
              send({ type: "INPUT.ARROW_UP" })
            },
            Enter() {
              send({ type: "INPUT.ENTER" })
            },
            Tab() {
              send({ type: "INPUT.TAB" })
            },
            Escape() {
              // A popup's Escape goes through its dismissable layer
              if (!inline) return
              send({ type: "INPUT.ESCAPE" })
            },
          }

          const exec = keyMap[getEventKey(event, { dir: prop("dir") })]
          if (!exec) return
          if (event.shiftKey && event.key !== "Tab") return

          exec(event)

          // Tab moves focus on; Enter submits the form unless it picked a suggestion
          const picksItem = event.key === "Enter" && open && isSelectable(prop("collection"), highlightedValue)
          if (event.key === "ArrowDown" || event.key === "ArrowUp" || picksItem) {
            event.preventDefault()
          }
        },
      })
    },

    getHighlightProps() {
      return normalize.element({
        ...parts.highlight.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getHighlightId(scope),
        "aria-hidden": true,
        "data-empty": dataAttr(empty),
        style: {
          pointerEvents: "none",
          userSelect: "none",
          whiteSpace: "pre",
          overflow: "hidden",
        },
      })
    },

    getTokenProps(props) {
      const { token } = props
      const tokenState = getTokenState(props)
      return normalize.element({
        ...parts.token.attrs(scope.id),
        "data-type": token.type,
        "data-key": token.key,
        "data-active": dataAttr(tokenState.active),
        "data-invalid": dataAttr(tokenState.invalid),
      })
    },

    getClearTriggerProps() {
      return normalize.button({
        ...parts.clearTrigger.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getClearTriggerId(scope),
        type: "button",
        tabIndex: -1,
        disabled: disabled || readOnly,
        hidden: empty,
        "aria-label": translations.clearTriggerLabel,
        "aria-controls": dom.getInputId(scope),
        onPointerDown(event) {
          if (!isLeftClick(event)) return
          // Keep focus in the input
          event.preventDefault()
        },
        onClick(event) {
          if (event.defaultPrevented || !interactive) return
          send({ type: "CLEAR_TRIGGER.CLICK", src: "clear-trigger" })
        },
      })
    },

    getPositionerProps() {
      return normalize.element({
        ...parts.positioner.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getPositionerId(scope),
        ...getDismissableLayerAttrs(layer),
        style: {
          ...(inline ? undefined : popperStyles.floating),
          ...getDismissableLayerStyle(layer),
        },
      })
    },

    getContentProps() {
      return normalize.element({
        ...parts.content.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getContentId(scope),
        tabIndex: -1,
        role: "presentation",
        hidden: !open,
        "data-state": open ? "open" : "closed",
        "data-placement": currentPlacement,
        "data-side": side,
        "data-align": align,
        "data-loading": dataAttr(loading),
        "data-inline": dataAttr(inline),
        ...getDismissableLayerAttrs(layer),
        style: getDismissableLayerStyle(layer, { pointerEvents: true }),
        onPointerDown(event) {
          if (!isLeftClick(event)) return
          // Picking a suggestion keeps focus in the input
          event.preventDefault()
        },
      })
    },

    getListProps() {
      return normalize.element({
        ...parts.list.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getListId(scope),
        role: "listbox",
        tabIndex: -1,
        "aria-label": translations.listLabel,
        "aria-busy": ariaAttr(loading),
        "data-loading": dataAttr(loading),
        "data-empty": dataAttr(collection.size === 0),
      })
    },

    getEmptyProps() {
      return normalize.element({
        ...parts.empty.attrs(scope.id),
        dir: prop("dir"),
        role: "status",
        "aria-live": "polite",
        "aria-atomic": true,
        hidden: collection.size > 0 || loading || !prop("showEmpty"),
      })
    },

    getItemGroupProps(props) {
      return normalize.element({
        ...parts.itemGroup.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getItemGroupId(scope, props.id),
        role: "group",
        "aria-labelledby": dom.getItemGroupLabelId(scope, props.id),
      })
    },

    getItemGroupLabelProps(props) {
      return normalize.element({
        ...parts.itemGroupLabel.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getItemGroupLabelId(scope, props.htmlFor),
        role: "presentation",
      })
    },

    getItemProps(props) {
      const itemState = getItemState(props)
      const itemValue = itemState.value
      return normalize.element({
        ...parts.item.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getItemId(scope, itemValue),
        role: "option",
        tabIndex: -1,
        "aria-selected": itemState.highlighted,
        "aria-disabled": ariaAttr(itemState.disabled),
        "data-value": itemValue,
        "data-type": itemState.type,
        "data-highlighted": dataAttr(itemState.highlighted),
        "data-disabled": dataAttr(itemState.disabled),
        onPointerMove() {
          if (itemState.disabled || itemState.highlighted) return
          // Scrolling the list with the keyboard slides items under a resting pointer
          if (getInteractionModality() !== "pointer") return
          send({ type: "ITEM.POINTER_MOVE", value: itemValue })
        },
        onPointerLeave() {
          if (itemState.disabled) return
          if (getInteractionModality() !== "pointer") return
          send({ type: "ITEM.POINTER_LEAVE", value: itemValue })
        },
        onClick() {
          if (itemState.disabled) return
          send({ type: "ITEM.CLICK", value: itemValue, src: "item-select" })
        },
      })
    },

    getItemTextProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemText.attrs(scope.id),
        dir: prop("dir"),
        "data-type": itemState.type,
        "data-highlighted": dataAttr(itemState.highlighted),
        "data-disabled": dataAttr(itemState.disabled),
      })
    },

    getItemDescriptionProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemDescription.attrs(scope.id),
        dir: prop("dir"),
        id: `${dom.getItemId(scope, itemState.value)}:description`,
        "data-highlighted": dataAttr(itemState.highlighted),
      })
    },
  }
}
