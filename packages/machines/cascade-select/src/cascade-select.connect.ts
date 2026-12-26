import { getDismissableLayerAttrs, getDismissableLayerStyle } from "@zag-js/dom-query/dismissable"
import { ariaAttr, dataAttr, getEventKey, getEventTarget, isEditableElement, isSelfTarget } from "@zag-js/dom-query"
import { isValidTabEvent } from "@zag-js/dom-query/tabbable"
import { getInteractionModality } from "@zag-js/dom-query/focus-visible"
import { getPlacementDetails, getPlacementStyles } from "@zag-js/popper"
import type { EventKeyMap, NormalizeProps, PropTypes } from "@zag-js/types"
import type { Service } from "@zag-js/core"
import { isEqual } from "@zag-js/utils/object"
import { parts } from "./cascade-select.anatomy"
import { dom } from "./cascade-select.dom"
import type {
  CascadeSelectApi,
  CascadeSelectSchema,
  ContentState,
  ItemProps,
  ItemState,
  RootState,
  TreeNode,
  TriggerState,
} from "./cascade-select.types"

export function connect<T extends PropTypes, V = TreeNode>(
  service: Service<CascadeSelectSchema>,
  normalize: NormalizeProps<T>,
): CascadeSelectApi<T, V> {
  const { send, context, prop, scope, computed, state } = service
  const field = prop("field")
  const labelId = field?.labelId ?? dom.getLabelId(scope)
  const layer = context.get("layer")

  const collection = prop("collection")
  const value = context.get("value")
  const open = state.hasTag("open")
  const focused = state.matches("focused")
  const highlightedIndexPath = computed("highlightedIndexPath")
  const highlightedValue = context.get("highlightedValue")
  const virtualFocus = prop("virtualFocus")
  const currentPlacement = context.get("currentPlacement")
  const { side: currentPlacementSide, align: currentPlacementAlign } = getPlacementDetails(currentPlacement)
  const disabled = prop("disabled") || context.get("fieldsetDisabled")
  const interactive = computed("isInteractive")
  const valueAsString = computed("valueAsString")

  const highlightedItems = computed("highlightedItems")
  const selectedItems = computed("selectedItems")

  const popperStyles = getPlacementStyles({
    ...prop("positioning"),
    placement: currentPlacement,
  })

  const hasSelectedItems = value.length > 0
  const empty = value.length === 0

  // Read when called: the item can become disabled after this render
  function isHighlightedItemDisabled() {
    const collection = prop("collection")
    const node = collection.at(computed("highlightedIndexPath"))
    return node != null && collection.getNodeDisabled(node)
  }

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  const getItemState = (props: ItemProps<V>): ItemState => {
    const { item, indexPath, value: itemValue } = props
    const depth = indexPath ? indexPath.length : 0

    const highlighted = itemValue.every((v, i) => v === highlightedValue[i])
    const selected = value.some((v) => isEqual(v, itemValue))
    const children = collection.getNodeChildren(collection.at(indexPath))
    const highlightedChild = children[highlightedIndexPath[depth]] as V | undefined
    const highlightedIndex = highlightedIndexPath[depth]

    return {
      value: itemValue,
      disabled: disabled || collection.getNodeDisabled(item),
      highlighted,
      selected,
      hasChildren: collection.isBranchNode(item),
      depth,
      highlightedChild,
      highlightedIndex,
    }
  }

  function getRootState(): RootState {
    return { open, disabled: !!disabled, readOnly: !!prop("readOnly"), invalid: !!prop("invalid") }
  }

  function getTriggerState(): TriggerState {
    return {
      open,
      focused,
      disabled: !!disabled,
      invalid: !!prop("invalid"),
      readOnly: !!prop("readOnly"),
      placeholderShown: !hasSelectedItems,
      placement: currentPlacement,
      side: currentPlacementSide,
      align: currentPlacementAlign,
    }
  }

  function getContentState(): ContentState {
    return { open, nested: !!layer?.nested, hasNested: !!layer?.hasNested }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    collection,
    open,
    focused,
    multiple: !!prop("multiple"),
    disabled,
    value,
    highlightedValue,
    highlightedItems,
    selectedItems,
    hasSelectedItems,
    empty,
    valueAsString,

    reposition(options = {}) {
      send({ type: "POSITIONING.SET", options })
    },

    focus() {
      dom.getTriggerEl(scope)?.focus({ preventScroll: true })
    },

    setOpen(nextOpen, reason = "script") {
      send({ type: nextOpen ? "OPEN" : "CLOSE", src: reason, replaces: "open" })
    },

    setHighlightedValue(value) {
      send({ type: "HIGHLIGHTED_VALUE.SET", value, src: "script" })
    },

    setValue(value) {
      send({ type: "VALUE.SET", value, src: "script" })
    },

    selectValue(value) {
      send({ type: "ITEM.SELECT", value, src: "script" })
    },

    clearValue(value) {
      if (value) {
        send({ type: "ITEM.CLEAR", value, src: "script" })
      } else {
        send({ type: "VALUE.CLEAR", src: "script" })
      }
    },

    getItemState,

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(rootState.disabled),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-invalid": dataAttr(rootState.invalid),
        "data-state": rootState.open ? "open" : "closed",
      })
    },

    getLabelProps() {
      return normalize.label({
        ...parts.label.attrs(scope.id),
        id: dom.getLabelId(scope),
        dir: prop("dir"),
        htmlFor: dom.getHiddenInputId(scope),
        "data-disabled": dataAttr(disabled),
        "data-readonly": dataAttr(prop("readOnly")),
        "data-invalid": dataAttr(prop("invalid")),
        onClick(event) {
          if (event.defaultPrevented) return
          if (disabled) return
          const triggerEl = dom.getTriggerEl(scope)
          triggerEl?.focus({ preventScroll: true, focusVisible: false })
        },
      })
    },

    getControlProps() {
      return normalize.element({
        ...parts.control.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(disabled),
        "data-focus": dataAttr(focused),
        "data-readonly": dataAttr(prop("readOnly")),
        "data-invalid": dataAttr(prop("invalid")),
        "data-state": open ? "open" : "closed",
      })
    },

    getTriggerState,
    getTriggerProps() {
      const triggerState = getTriggerState()
      return normalize.button({
        ...parts.trigger.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getTriggerId(scope),
        type: "button",
        role: "combobox",
        "aria-controls": dom.getContentId(scope),
        "aria-expanded": triggerState.open,
        "aria-haspopup": "listbox",
        "aria-labelledby": labelId,
        "aria-describedby": field?.ariaDescribedby,
        "aria-invalid": ariaAttr(triggerState.invalid),
        "data-state": triggerState.open ? "open" : "closed",
        "data-disabled": dataAttr(triggerState.disabled),
        "data-readonly": dataAttr(triggerState.readOnly),
        "data-invalid": dataAttr(triggerState.invalid),
        "data-focus": dataAttr(triggerState.focused),
        "data-placement": triggerState.placement,
        "data-side": triggerState.side,
        "data-align": triggerState.align,
        "data-placeholder-shown": dataAttr(triggerState.placeholderShown),
        disabled: triggerState.disabled,
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          send({ type: "TRIGGER.CLICK", src: "trigger-click" })
        },
        onFocus() {
          send({ type: "TRIGGER.FOCUS" })
        },
        onBlur() {
          send({ type: "TRIGGER.BLUR" })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (!interactive) return

          const keyMap: EventKeyMap = {
            ArrowUp() {
              send({ type: "TRIGGER.ARROW_UP", src: "arrow-key" })
            },
            ArrowDown(event) {
              send({ type: event.altKey ? "OPEN" : "TRIGGER.ARROW_DOWN", src: "arrow-key" })
            },
            ArrowLeft() {
              send({ type: "TRIGGER.ARROW_LEFT", src: "arrow-key" })
            },
            ArrowRight() {
              send({ type: "TRIGGER.ARROW_RIGHT", src: "arrow-key" })
            },
            Enter() {
              send({ type: "TRIGGER.ENTER", src: "trigger-click" })
            },
            Space() {
              send({ type: "TRIGGER.ENTER", src: "trigger-click" })
            },
          }

          const exec = keyMap[getEventKey(event, { dir: prop("dir") })]
          if (exec) {
            exec(event)
            event.preventDefault()
          }
        },
      })
    },

    getClearTriggerProps() {
      return normalize.button({
        ...parts.clearTrigger.attrs(scope.id),
        dir: prop("dir"),
        type: "button",
        "aria-label": "Clear value",
        hidden: !hasSelectedItems,
        "data-disabled": dataAttr(disabled),
        "data-readonly": dataAttr(prop("readOnly")),
        "data-invalid": dataAttr(prop("invalid")),
        disabled,
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          send({ type: "CLEAR_TRIGGER.CLICK", src: "clear-trigger" })
        },
      })
    },

    getPositionerProps() {
      return normalize.element({
        ...parts.positioner.attrs(scope.id),
        dir: prop("dir"),
        ...getDismissableLayerAttrs(layer),
        style: {
          ...popperStyles.floating,
          ...getDismissableLayerStyle(layer),
        },
      })
    },

    getContentState,
    getContentProps() {
      const highlightedItemId = highlightedValue ? dom.getItemId(scope, highlightedValue.toString()) : undefined
      const contentState = getContentState()

      return normalize.element({
        ...parts.content.attrs(scope.id),
        id: dom.getContentId(scope),
        role: "listbox",
        "aria-labelledby": labelId,
        "aria-activedescendant": virtualFocus ? highlightedItemId : undefined,
        "data-activedescendant": highlightedItemId,
        "data-state": contentState.open ? "open" : "closed",
        "aria-multiselectable": prop("multiple"),
        "aria-required": prop("required"),
        "aria-readonly": prop("readOnly"),

        hidden: !contentState.open,
        tabIndex: 0,
        ...getDismissableLayerAttrs(layer),
        style: getDismissableLayerStyle(layer, { pointerEvents: true }),
        onFocus(event) {
          if (virtualFocus || !isSelfTarget(event)) return
          send({ type: "CONTENT.FOCUS" })
        },
        onKeyDown(event) {
          if (!interactive) return
          // Real focus: keys come from the focused item
          const fromItem = !virtualFocus && getEventTarget<Element>(event)?.hasAttribute(parts.item.attr)
          if (!isSelfTarget(event) && !fromItem) return

          // cascader should not be navigated using tab key so we prevent it
          if (event.key === "Tab") {
            const valid = isValidTabEvent(event)
            if (!valid) {
              event.preventDefault()
              return
            }
          }

          const keyMap: Record<string, () => void> = {
            ArrowDown() {
              send({ type: "CONTENT.ARROW_DOWN" })
            },
            ArrowUp() {
              send({ type: "CONTENT.ARROW_UP" })
            },
            ArrowRight() {
              send({ type: "CONTENT.ARROW_RIGHT" })
            },
            ArrowLeft() {
              send({ type: "CONTENT.ARROW_LEFT", src: "arrow-key" })
            },
            Home() {
              send({ type: "CONTENT.HOME" })
            },
            End() {
              send({ type: "CONTENT.END" })
            },
            Enter() {
              if (isHighlightedItemDisabled()) return
              send({ type: "CONTENT.ENTER", src: "item-select" })
            },
            Space() {
              if (isHighlightedItemDisabled()) return
              send({ type: "CONTENT.ENTER", src: "item-select" })
            },
          }

          const exec = keyMap[getEventKey(event, { dir: prop("dir") })]
          if (exec) {
            exec()
            event.preventDefault()
            return
          }

          if (isEditableElement(event.target)) {
            return
          }
        },
        onPointerMove(event) {
          if (!interactive) return
          send({ type: "POINTER_MOVE", clientX: event.clientX, clientY: event.clientY, target: event.target })
        },
      })
    },

    getListProps(props: ItemProps<V>) {
      const itemState = getItemState(props)

      return normalize.element({
        ...parts.list.attrs(scope.id),
        id: dom.getListId(scope, itemState.value.toString()),
        dir: prop("dir"),
        "data-depth": itemState.depth,
        "aria-level": itemState.depth,
        role: "group",
      })
    },

    getIndicatorProps() {
      return normalize.element({
        ...parts.indicator.attrs(scope.id),
        dir: prop("dir"),
        "aria-hidden": true,
        "data-state": open ? "open" : "closed",
        "data-disabled": dataAttr(disabled),
        "data-readonly": dataAttr(prop("readOnly")),
        "data-invalid": dataAttr(prop("invalid")),
      })
    },

    getItemProps(props: ItemProps<V>) {
      const { indexPath } = props
      const itemState = getItemState(props)

      return normalize.element({
        ...parts.item.attrs(scope.id),
        id: dom.getItemId(scope, itemState.value.toString()),
        dir: prop("dir"),
        role: "treeitem",
        "aria-haspopup": itemState.hasChildren ? "menu" : undefined,
        "aria-expanded": itemState.hasChildren ? itemState.highlighted : false,
        "aria-controls": itemState.hasChildren ? dom.getListId(scope, itemState.value.toString()) : undefined,
        "aria-owns": itemState.hasChildren ? dom.getListId(scope, itemState.value.toString()) : undefined,
        "aria-disabled": ariaAttr(itemState.disabled),
        "data-value": itemState.value.toString(),
        "data-disabled": dataAttr(itemState.disabled),
        "data-highlighted": dataAttr(itemState.highlighted),
        "data-selected": dataAttr(itemState.selected),
        "data-depth": itemState.depth,
        "data-state": itemState.selected ? "checked" : "unchecked",
        "data-type": itemState.hasChildren ? "branch" : "leaf",
        "data-index-path": indexPath.toString(),
        tabIndex: virtualFocus ? undefined : -1,
        onFocus(event) {
          if (virtualFocus || getEventTarget(event) !== event.currentTarget) return
          send({ type: "ITEM.FOCUS", value: itemState.value })
        },
        onDoubleClick() {
          if (itemState.disabled) return
          send({ type: "CLOSE", src: "item-select" })
        },
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          if (itemState.disabled) return
          send({ type: "ITEM.CLICK", value: itemState.value, indexPath, src: "item-select" })
        },
        onPointerMove(event) {
          if (!interactive) return
          if (itemState.disabled || event.pointerType !== "mouse") return
          if (getInteractionModality() !== "pointer") return
          if (isEqual(itemState.value, highlightedValue)) return
          send({
            type: "ITEM.POINTER_ENTER",
            value: itemState.value,
            indexPath,
            clientX: event.clientX,
            clientY: event.clientY,
          })
        },
        onPointerLeave(event) {
          if (!interactive) return
          if (itemState.disabled) return
          if (event.pointerType !== "mouse") return
          if (getInteractionModality() !== "pointer") return

          send({
            type: "ITEM.POINTER_LEAVE",
            value: itemState.value,
            indexPath,
            clientX: event.clientX,
            clientY: event.clientY,
          })
        },
      })
    },

    getItemTextProps(props: ItemProps<V>) {
      const { item } = props
      const itemValue = collection.getNodeValue(item)
      const itemState = getItemState(props)
      return normalize.element({
        dir: prop("dir"),
        ...parts.itemText.attrs(scope.id),
        "data-value": itemValue,
        "data-highlighted": dataAttr(itemState.highlighted),
        "data-state": itemState.selected ? "checked" : "unchecked",
        "data-disabled": dataAttr(itemState.disabled),
      })
    },

    getItemIndicatorProps(props: ItemProps<V>) {
      const { item } = props
      const itemValue = collection.getNodeValue(item)
      const itemState = getItemState(props)

      return normalize.element({
        ...parts.itemIndicator.attrs(scope.id),
        dir: prop("dir"),
        "data-value": itemValue,
        "data-highlighted": dataAttr(itemState.highlighted),
        "data-type": itemState.hasChildren ? "branch" : "leaf",
        "data-state": itemState.selected ? "checked" : "unchecked",
        hidden: !itemState.selected,
      })
    },

    getValueTextProps() {
      return normalize.element({
        ...parts.valueText.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(disabled),
        "data-invalid": dataAttr(prop("invalid")),
        "data-focus": dataAttr(focused),
      })
    },

    getHiddenInputProps() {
      const defaultValue = context.hash("value")

      return normalize.input({
        name: prop("name"),
        form: prop("form"),
        disabled,
        multiple: prop("multiple"),
        required: prop("required"),
        readOnly: prop("readOnly"),
        hidden: true,
        "aria-hidden": true,
        id: dom.getHiddenInputId(scope),
        defaultValue,
        "aria-labelledby": labelId,
      })
    },
  }
}
