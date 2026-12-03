import type { CollectionItem } from "@zag-js/collection"
import { dataAttr, getEventKey, getEventPoint, isLeftClick } from "@zag-js/dom-query"
import { isFocusVisible } from "@zag-js/dom-query/focus-visible"
import type { EventKeyMap, NormalizeProps, PropTypes } from "@zag-js/types"
import { toPx } from "@zag-js/utils/number"
import { isTypeaheadKey } from "@zag-js/utils/search"
import { parts } from "./wheel-picker.anatomy"
import * as dom from "./wheel-picker.dom"
import type {
  ItemProps,
  ItemState,
  RootState,
  WheelPickerApi,
  WheelPickerItem,
  WheelPickerService,
} from "./wheel-picker.types"
import { getRowCount, getRowItem } from "./utils/rows"

export function connect<T extends PropTypes, V extends CollectionItem = CollectionItem>(
  service: WheelPickerService<V>,
  normalize: NormalizeProps<T>,
): WheelPickerApi<T, V> {
  const { context, prop, scope, send, state, computed } = service

  const collection = prop("collection")
  const loop = prop("loop")
  const itemHeight = prop("itemHeight")
  const visibleCount = prop("visibleCount")
  const value = context.get("value")
  const selectedItem = collection.find(value)
  const interactive = computed("interactive")
  const padding = "calc((var(--wheel-picker-visible-count) - 1) / 2 * var(--wheel-picker-item-height))"

  const items: WheelPickerItem<V>[] = Array.from({ length: getRowCount({ collection, loop }) }, (_, index) => ({
    item: getRowItem({ collection, loop }, index)!,
    index,
  }))

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return {
      disabled: computed("disabled"),
      readOnly: !!prop("readOnly"),
      invalid: !!prop("invalid"),
      scrolling: !state.matches("idle"),
      dragging: state.matches("dragging"),
      focused: context.get("focused"),
      focusVisible: context.get("focusVisible"),
    }
  }

  function getItemState(props: ItemProps<V>): ItemState {
    const itemValue = collection.getItemValue(props.item)
    return {
      value: itemValue,
      selected: itemValue === value,
      disabled: computed("disabled") || collection.getItemDisabled(props.item),
    }
  }

  function getDataAttrs(rootState: RootState) {
    return {
      "data-disabled": dataAttr(rootState.disabled),
      "data-readonly": dataAttr(rootState.readOnly),
      "data-invalid": dataAttr(rootState.invalid),
      "data-scrolling": dataAttr(rootState.scrolling),
      "data-dragging": dataAttr(rootState.dragging),
      "data-focus": dataAttr(rootState.focused),
      "data-focus-visible": dataAttr(rootState.focusVisible),
    }
  }

  function getAriaLabelledBy() {
    if (prop("aria-labelledby")) return prop("aria-labelledby")
    if (prop("aria-label")) return undefined
    if (!context.get("rendered").label) return undefined
    return dom.getLabelId(scope)
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    value,
    selectedItem,
    valueAsString: collection.stringifyItem(selectedItem) ?? "",
    scrolling: !state.matches("idle"),
    items,
    setValue(value) {
      send({ type: "VALUE.SET", value, src: "script" })
    },
    focus() {
      dom.getViewportEl(scope)?.focus({ preventScroll: true })
    },

    getRootState,
    getItemState,

    getRootProps() {
      return normalize.element({
        ...parts.root.attrs(scope.id),
        id: dom.getRootId(scope),
        dir: prop("dir"),
        ...getDataAttrs(getRootState()),
        style: {
          "--wheel-picker-item-height": toPx(itemHeight),
          "--wheel-picker-visible-count": visibleCount,
        },
      })
    },

    getLabelProps() {
      return normalize.label({
        ...parts.label.attrs(scope.id),
        id: dom.getLabelId(scope),
        dir: prop("dir"),
        ...getDataAttrs(getRootState()),
        onClick(event) {
          event.preventDefault()
          dom.getViewportEl(scope)?.focus({ preventScroll: true })
        },
      })
    },

    getControlProps() {
      return normalize.element({
        ...parts.control.attrs(scope.id),
        dir: prop("dir"),
        ...getDataAttrs(getRootState()),
        style: {
          position: "relative",
        },
      })
    },

    getViewportProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.viewport.attrs(scope.id),
        id: dom.getViewportId(scope),
        dir: prop("dir"),
        role: "spinbutton",
        tabIndex: rootState.disabled ? undefined : 0,
        "aria-label": prop("aria-label"),
        "aria-labelledby": getAriaLabelledBy(),
        "aria-valuemin": 0,
        "aria-valuemax": Math.max(0, collection.size - 1),
        "aria-valuenow": Math.max(0, collection.indexOf(value)),
        "aria-valuetext": collection.stringifyItem(selectedItem) ?? undefined,
        "aria-disabled": rootState.disabled || undefined,
        "aria-readonly": rootState.readOnly || undefined,
        "aria-invalid": rootState.invalid || undefined,
        ...getDataAttrs(rootState),
        style: {
          height: "calc(var(--wheel-picker-item-height) * var(--wheel-picker-visible-count))",
          overflowY: interactive ? "auto" : "hidden",
          // Snapping would fight the drag
          scrollSnapType: rootState.dragging ? "none" : "y mandatory",
          scrollbarWidth: "none",
          overscrollBehavior: "contain",
        },
        onPointerDown(event) {
          // Touch and pen scroll natively
          if (event.pointerType !== "mouse") return
          if (!isLeftClick(event)) return
          if (!interactive) return
          send({ type: "VIEWPORT.POINTER_DOWN", point: getEventPoint(event), pointerId: event.pointerId })
          event.preventDefault()
        },
        onFocus() {
          send({ type: "VIEWPORT.FOCUS", focusVisible: isFocusVisible() })
        },
        onBlur() {
          send({ type: "VIEWPORT.BLUR" })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (!interactive) return

          const keyMap: EventKeyMap = {
            ArrowDown(event) {
              send({ type: "STEP", step: 1, repeat: event.repeat, src: "keyboard" })
            },
            ArrowUp(event) {
              send({ type: "STEP", step: -1, repeat: event.repeat, src: "keyboard" })
            },
            PageDown(event) {
              send({ type: "STEP", step: visibleCount - 1, repeat: event.repeat, src: "keyboard" })
            },
            PageUp(event) {
              send({ type: "STEP", step: -(visibleCount - 1), repeat: event.repeat, src: "keyboard" })
            },
            Home() {
              send({ type: "BOUNDARY", boundary: "first", src: "keyboard" })
            },
            End() {
              send({ type: "BOUNDARY", boundary: "last", src: "keyboard" })
            },
          }

          const exec = keyMap[getEventKey(event, { dir: prop("dir") })]
          if (exec) {
            exec(event)
            event.preventDefault()
            return
          }

          if (isTypeaheadKey(event)) {
            send({ type: "TYPEAHEAD", key: event.key, src: "typeahead" })
            event.preventDefault()
          }
        },
      })
    },

    getItemGroupProps() {
      return normalize.element({
        ...parts.itemGroup.attrs(scope.id),
        dir: prop("dir"),
        "aria-hidden": true,
        // Firefox ignores viewport padding in the scroll range
        style: {
          paddingBlock: padding,
        },
      })
    },

    getItemProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.item.attrs(scope.id),
        dir: prop("dir"),
        "data-value": itemState.value ?? undefined,
        "data-index": props.index,
        "data-selected": dataAttr(itemState.selected),
        "data-disabled": dataAttr(itemState.disabled),
        style: {
          height: "var(--wheel-picker-item-height)",
          scrollSnapAlign: "center",
        },
        onClick(event) {
          if (event.defaultPrevented) return
          if (!isLeftClick(event)) return
          if (itemState.disabled) return
          send({ type: "ITEM.CLICK", index: props.index, src: "item-click" })
        },
      })
    },

    getHighlightProps() {
      return normalize.element({
        ...parts.highlight.attrs(scope.id),
        dir: prop("dir"),
        "aria-hidden": true,
        ...getDataAttrs(getRootState()),
        style: {
          position: "absolute",
          insetInline: 0,
          top: padding,
          height: "var(--wheel-picker-item-height)",
          pointerEvents: "none",
        },
      })
    },

    getHiddenInputProps() {
      return normalize.input({
        id: dom.getHiddenInputId(scope),
        type: "text",
        hidden: true,
        name: prop("name"),
        form: prop("form"),
        disabled: computed("disabled"),
        defaultValue: value ?? "",
      })
    },
  }
}
