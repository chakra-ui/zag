import { exceedsMaxSelected, getSelectAllCoverage, selectAllValues } from "@zag-js/collection"
import type { Service } from "@zag-js/core"
import { getDismissableLayerAttrs, getDismissableLayerStyle } from "@zag-js/dom-query/dismissable"
import {
  ariaAttr,
  contains,
  dataAttr,
  getEventKey,
  getEventTarget,
  getNativeEvent,
  isComposingEvent,
  isEditableElement,
  visuallyHiddenStyle,
} from "@zag-js/dom-query"
import { isValidTabEvent } from "@zag-js/dom-query/tabbable"
import { isInternalChangeEvent } from "@zag-js/dom-query/form"
import { getInteractionModality } from "@zag-js/dom-query/focus-visible"
import { getPlacementDetails, getPlacementStyles } from "@zag-js/popper"
import type { EventKeyMap, NormalizeProps, PropTypes, Required } from "@zag-js/types"
import { mergeWithDefault } from "@zag-js/utils/object"
import { ensure } from "@zag-js/utils/guard"
import { parts } from "./select.anatomy"
import * as dom from "./select.dom"
import type {
  CollectionItem,
  ContentState,
  IntlTranslations,
  ItemProps,
  ItemState,
  RootState,
  ScrollArrowProps,
  SelectAllState,
  SelectApi,
  SelectSchema,
  TriggerState,
} from "./select.types"
import { SELECT_ALL_VALUE } from "./utils/select-all"
import { isTypeaheadKey } from "@zag-js/utils/search"

// Keys a closed select leaves to the toolbar it's in, by the toolbar's orientation
const TOOLBAR_KEYS = {
  horizontal: new Set(["ArrowLeft", "ArrowRight", "Home", "End"]),
  vertical: new Set(["ArrowUp", "ArrowDown", "Home", "End"]),
}

const defaultTranslations: Required<IntlTranslations> = {
  clearTriggerLabel: "Clear value",
  itemAnnouncement: ({ label, selected }) => (selected ? `${label}, selected` : label),
}

export function connect<T extends PropTypes, V extends CollectionItem = CollectionItem>(
  service: Service<SelectSchema<V>>,
  normalize: NormalizeProps<T>,
): SelectApi<T, V> {
  const { context, prop, scope, state, computed, send, refs } = service
  const rendered = context.get("rendered")
  const field = prop("field")
  const labelId = field?.labelId ?? (rendered.label ? dom.getLabelId(scope) : undefined)
  const layer = context.get("layer")
  const translations = mergeWithDefault(defaultTranslations, prop("translations"))

  const disabled = prop("disabled") || context.get("fieldsetDisabled")
  const invalid = !!prop("invalid")
  const required = !!prop("required")
  const readOnly = !!prop("readOnly")
  const isMaxSelected = computed("isMaxSelected")
  const collection = prop("collection")
  const popupType = prop("popupType")
  const isDialogPopup = popupType === "dialog"

  const open = state.hasTag("open")
  const focused = state.matches("focused")

  const scrollArrowVisibility = context.get("scrollArrowVisibility")
  const scrollTopArrowVisible = scrollArrowVisibility === "top" || scrollArrowVisibility === "both"
  const scrollBottomArrowVisible = scrollArrowVisibility === "bottom" || scrollArrowVisibility === "both"
  const openMethod = refs.get("openMethod")
  const scrollArrowsEnabled = openMethod !== "touch"

  const highlightedValue = context.get("highlightedValue")
  const highlightedItem = context.get("highlightedItem")
  const selectedItems = computed("selectedItems")
  const currentPlacement = context.get("currentPlacement")
  const aligned = context.get("aligned")
  const alignStyles = context.get("alignStyles")
  const { side: currentPlacementSide, align: currentPlacementAlign } = getPlacementDetails(currentPlacement)

  const interactive = computed("isInteractive")

  const ariaActiveDescendant = highlightedValue ? dom.getItemId(scope, highlightedValue) : undefined
  const inputFocused = context.get("inputFocused")
  const virtualFocus = prop("virtualFocus")

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  // Each part of an item asks for its state, so compute it once per item per render
  const itemStates = new Map<unknown, ItemState>()
  let selectedValues: Set<string> | undefined

  function getItemState(props: ItemProps): ItemState {
    const cached = itemStates.get(props.item)
    if (cached) return cached
    const itemDisabled = collection.getItemDisabled(props.item)
    const value = collection.getItemValue(props.item)
    ensure(value, () => `[zag-js] No value found for item ${JSON.stringify(props.item)}`)
    const selected = (selectedValues ??= new Set(context.get("value"))).has(value)
    const state: ItemState = {
      value,
      // at the max, only the selected items can be toggled
      disabled: Boolean(disabled || itemDisabled || (isMaxSelected && !selected)),
      highlighted: highlightedValue === value,
      selected,
    }
    itemStates.set(props.item, state)
    return state
  }

  // Read when called: the item can become disabled after this render
  function isHighlightedItemDisabled() {
    const collection = prop("collection")
    return collection.getItemDisabled(collection.find(context.get("highlightedValue")))
  }

  let selectAllState: SelectAllState | undefined
  function getSelectAllState(): SelectAllState {
    if (selectAllState) return selectAllState
    const value = context.get("value")
    const { enabled, checked, indeterminate } = getSelectAllCoverage(collection, value)
    const overMax = !checked && exceedsMaxSelected(value, selectAllValues(collection, value), prop("maxSelected"))
    selectAllState = {
      checked,
      indeterminate,
      highlighted: highlightedValue === SELECT_ALL_VALUE,
      disabled: !!disabled || enabled.length === 0 || overMax,
    }
    return selectAllState
  }

  function getRootState(): RootState {
    return { open, disabled: !!disabled, invalid, readOnly, required, focused }
  }

  function getTriggerState(): TriggerState {
    return { ...getRootState(), placeholderShown: !computed("hasSelectedItems") }
  }

  function getContentState(): ContentState {
    return {
      open,
      nested: !!layer?.nested,
      hasNested: !!layer?.hasNested,
      placement: currentPlacement,
      side: currentPlacementSide,
      align: currentPlacementAlign,
    }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  const popperStyles = getPlacementStyles({
    ...prop("positioning"),
    placement: currentPlacement,
  })

  return {
    open: open,
    focused: focused,
    scrollArrowVisibility: scrollArrowsEnabled ? scrollArrowVisibility : "none",
    empty: context.get("value").length === 0,
    highlightedItem,
    highlightedValue,
    selectedItems,
    hasSelectedItems: computed("hasSelectedItems"),
    value: context.get("value"),
    valueAsString: computed("valueAsString"),
    collection,
    multiple: !!prop("multiple"),
    isMaxSelected,
    disabled: !!disabled,
    reposition(options = {}) {
      send({ type: "POSITIONING.SET", options })
    },
    focus() {
      dom.getTriggerEl(scope)?.focus({ preventScroll: true })
    },
    setOpen(nextOpen, reason = "script") {
      send({ type: nextOpen ? "OPEN" : "CLOSE", src: reason, replaces: "open" })
    },
    selectValue(value) {
      send({ type: "ITEM.SELECT", value, src: "script" })
    },
    setValue(value) {
      send({ type: "VALUE.SET", value, src: "script" })
    },
    selectAll() {
      const value = context.get("value")
      const next = selectAllValues(collection, value)
      if (exceedsMaxSelected(value, next, prop("maxSelected"))) return
      send({ type: "VALUE.SET", value: next, src: "script" })
    },
    setHighlightedValue(value) {
      send({ type: "HIGHLIGHTED_VALUE.SET", value })
    },
    clearValue(value) {
      if (value) {
        send({ type: "ITEM.CLEAR", value, src: "script" })
      } else {
        send({ type: "VALUE.CLEAR", src: "script" })
      }
    },

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        "data-state": rootState.open ? "open" : "closed",
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        "data-readonly": dataAttr(rootState.readOnly),
      })
    },

    getLabelProps() {
      const rootState = getRootState()
      return normalize.label({
        dir: prop("dir"),
        id: dom.getLabelId(scope),
        ...parts.label.attrs(scope.id),
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-required": dataAttr(rootState.required),
        htmlFor: dom.getHiddenSelectId(scope),
        onClick(event) {
          if (event.defaultPrevented) return
          if (rootState.disabled) return
          dom.getTriggerEl(scope)?.focus({ preventScroll: true })
        },
      })
    },

    getControlProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.control.attrs(scope.id),
        dir: prop("dir"),
        "data-state": rootState.open ? "open" : "closed",
        "data-focus": dataAttr(rootState.focused),
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
      })
    },

    getValueTextProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.valueText.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        "data-focus": dataAttr(rootState.focused),
      })
    },

    getTriggerState,
    getTriggerProps() {
      const triggerState = getTriggerState()
      return normalize.button({
        id: dom.getTriggerId(scope),
        disabled: triggerState.disabled,
        dir: prop("dir"),
        type: "button",
        role: "combobox",
        "aria-controls": `${dom.getListId(scope)} ${dom.getContentId(scope)}`,
        "aria-expanded": triggerState.open,
        "aria-haspopup": popupType,
        "data-state": triggerState.open ? "open" : "closed",
        "aria-invalid": triggerState.invalid,
        "aria-required": triggerState.required,
        "aria-labelledby": labelId,
        "aria-describedby": field?.ariaDescribedby,
        ...parts.trigger.attrs(scope.id),
        "data-disabled": dataAttr(triggerState.disabled),
        "data-invalid": dataAttr(triggerState.invalid),
        "data-readonly": dataAttr(triggerState.readOnly),
        "data-placement": currentPlacement,
        "data-align-with-trigger": dataAttr(aligned),
        "data-side": currentPlacementSide,
        "data-align": currentPlacementAlign,
        "data-placeholder-shown": dataAttr(triggerState.placeholderShown),
        onPointerDown(event) {
          refs.set("triggerPointerType", event.pointerType)
          if (!interactive || event.defaultPrevented) return
          if (event.pointerType !== "mouse" || event.button !== 0 || event.ctrlKey) return
          refs.set("openMethod", "mouse")
          send({
            type: "TRIGGER.POINTER_DOWN",
            point: { x: event.clientX, y: event.clientY },
            time: getNativeEvent(event).timeStamp,
            src: "trigger-click",
          })
        },
        onClick(event) {
          // Already toggled on pointerdown
          const pressed = refs.get("triggerPointerType") === "mouse"
          refs.set("triggerPointerType", null)
          if (pressed) return
          if (!interactive) return
          if (event.defaultPrevented) return
          const pointerType = (getNativeEvent(event) as PointerEvent)?.pointerType
          refs.set("openMethod", pointerType === "mouse" ? "mouse" : pointerType ? "touch" : "keyboard")
          send({ type: "TRIGGER.CLICK", src: "trigger-click" })
        },
        onFocus() {
          send({ type: "TRIGGER.FOCUS" })
        },
        onBlur() {
          send({ type: "TRIGGER.BLUR" })
        },
        onKeyDown(event) {
          refs.set("triggerPointerType", null)
          if (event.defaultPrevented) return
          if (!interactive) return

          const toolbar = !open && !event.altKey ? event.currentTarget.closest("[role=toolbar]") : null
          if (toolbar) {
            const orientation = toolbar.getAttribute("aria-orientation") === "vertical" ? "vertical" : "horizontal"
            if (TOOLBAR_KEYS[orientation].has(event.key)) return
          }

          refs.set("openMethod", "keyboard")

          // While open, Enter on the trigger picks the highlighted item
          const triggerEnterSrc = open ? getItemClickSrc(highlightedValue) : "trigger-click"

          const keyMap: EventKeyMap = {
            ArrowUp() {
              send({ type: "TRIGGER.ARROW_UP", src: "arrow-key" })
            },
            ArrowDown(event) {
              send({ type: event.altKey ? "OPEN" : "TRIGGER.ARROW_DOWN", src: "arrow-key" })
            },
            ArrowLeft() {
              send({ type: "TRIGGER.ARROW_LEFT", src: "keyboard" })
            },
            ArrowRight() {
              send({ type: "TRIGGER.ARROW_RIGHT", src: "keyboard" })
            },
            Home() {
              send({ type: "TRIGGER.HOME", src: "keyboard" })
            },
            End() {
              send({ type: "TRIGGER.END", src: "keyboard" })
            },
            Enter() {
              if (state.hasTag("open") && isHighlightedItemDisabled()) return
              send({ type: "TRIGGER.ENTER", src: triggerEnterSrc })
            },
            Space(event) {
              // Read at keydown: the search ends on a timer, without a re-render
              if (computed("isTypingAhead")) {
                send({ type: "TRIGGER.TYPEAHEAD", key: event.key, src: "typeahead" })
              } else {
                keyMap.Enter?.(event)
              }
            },
          }

          const exec =
            keyMap[
              getEventKey(event, {
                dir: prop("dir"),
                orientation: "vertical",
              })
            ]

          if (exec) {
            exec(event)
            event.preventDefault()
            return
          }

          if (isTypeaheadKey(event)) {
            send({ type: "TRIGGER.TYPEAHEAD", key: event.key, src: "typeahead" })
            event.preventDefault()
          }
        },
      })
    },

    getIndicatorProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.indicator.attrs(scope.id),
        dir: prop("dir"),
        "aria-hidden": true,
        "data-state": rootState.open ? "open" : "closed",
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        "data-readonly": dataAttr(rootState.readOnly),
      })
    },

    getItemState,
    getItemProps(props) {
      const itemState = getItemState(props)

      return normalize.element({
        id: dom.getItemId(scope, itemState.value),
        role: "option",
        ...parts.item.attrs(scope.id),
        "data-type": "item",
        dir: prop("dir"),
        "data-value": itemState.value,
        "aria-selected": itemState.selected,
        "data-state": itemState.selected ? "checked" : "unchecked",
        "data-highlighted": dataAttr(itemState.highlighted),
        "data-disabled": dataAttr(itemState.disabled),
        "aria-disabled": ariaAttr(itemState.disabled),
        tabIndex: virtualFocus ? undefined : -1,
        onFocus(event) {
          if (virtualFocus || getEventTarget(event) !== event.currentTarget) return
          send({ type: "ITEM.FOCUS", value: itemState.value })
        },
        onPointerMove(event) {
          if (!prop("highlightOnHover")) return
          if (itemState.disabled || event.pointerType !== "mouse") return
          // keyboard-driven scroll fires pointermove on the item that slid under the cursor
          if (getInteractionModality() !== "pointer") return
          if (itemState.value === highlightedValue) return
          send({ type: "ITEM.POINTER_MOVE", value: itemState.value })
        },
        onClick(event) {
          if (event.defaultPrevented) return
          if (itemState.disabled) return
          send({ type: "ITEM.CLICK", src: "item-select", value: itemState.value })
        },
        onPointerLeave(event) {
          if (!prop("highlightOnHover")) return
          if (itemState.disabled) return
          if (props.persistFocus) return
          if (event.pointerType !== "mouse") return

          // keyboard-driven scroll fires pointerleave without any pointer input
          if (getInteractionModality() !== "pointer") return

          send({ type: "ITEM.POINTER_LEAVE" })
        },
      })
    },

    getSelectAllState,
    getSelectAllProps() {
      const selectAllState = getSelectAllState()
      const checkedState = selectAllState.checked
        ? "checked"
        : selectAllState.indeterminate
          ? "indeterminate"
          : "unchecked"
      return normalize.element({
        ...parts.item.attrs(scope.id),
        "data-type": "select-all",
        id: dom.getItemId(scope, SELECT_ALL_VALUE),
        role: "option",
        dir: prop("dir"),
        hidden: !prop("multiple"),
        "data-value": SELECT_ALL_VALUE,
        "aria-selected": selectAllState.checked,
        "aria-checked": selectAllState.indeterminate ? "mixed" : selectAllState.checked,
        "data-state": checkedState,
        "data-highlighted": dataAttr(selectAllState.highlighted),
        "data-disabled": dataAttr(selectAllState.disabled),
        "aria-disabled": ariaAttr(selectAllState.disabled),
        tabIndex: virtualFocus ? undefined : -1,
        onFocus(event) {
          if (virtualFocus || getEventTarget(event) !== event.currentTarget) return
          send({ type: "ITEM.FOCUS", value: SELECT_ALL_VALUE })
        },
        onPointerMove(event) {
          if (!prop("highlightOnHover")) return
          if (selectAllState.disabled || event.pointerType !== "mouse") return
          if (getInteractionModality() !== "pointer") return
          if (selectAllState.highlighted) return
          send({ type: "ITEM.POINTER_MOVE", value: SELECT_ALL_VALUE })
        },
        onClick(event) {
          if (event.defaultPrevented || selectAllState.disabled) return
          send({ type: "ITEM.CLICK", src: "select-all", value: SELECT_ALL_VALUE })
        },
        onPointerLeave(event) {
          if (!prop("highlightOnHover")) return
          if (selectAllState.disabled || event.pointerType !== "mouse") return
          if (getInteractionModality() !== "pointer") return
          send({ type: "ITEM.POINTER_LEAVE" })
        },
      })
    },

    getItemTextProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemText.attrs(scope.id),
        "data-state": itemState.selected ? "checked" : "unchecked",
        "data-disabled": dataAttr(itemState.disabled),
        "data-highlighted": dataAttr(itemState.highlighted),
      })
    },

    getItemIndicatorProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        "aria-hidden": true,
        ...parts.itemIndicator.attrs(scope.id),
        "data-state": itemState.selected ? "checked" : "unchecked",
        hidden: !itemState.selected,
      })
    },

    getItemGroupLabelProps(props) {
      const { htmlFor } = props
      return normalize.element({
        ...parts.itemGroupLabel.attrs(scope.id),
        id: dom.getItemGroupLabelId(scope, htmlFor),
        dir: prop("dir"),
        role: "presentation",
      })
    },

    getItemGroupProps(props) {
      const { id } = props
      return normalize.element({
        ...parts.itemGroup.attrs(scope.id),
        "data-disabled": dataAttr(disabled),
        id: dom.getItemGroupId(scope, id),
        "aria-labelledby": dom.getItemGroupLabelId(scope, id),
        role: "group",
        dir: prop("dir"),
      })
    },

    getClearTriggerProps() {
      const rootState = getRootState()
      return normalize.button({
        ...parts.clearTrigger.attrs(scope.id),
        type: "button",
        "aria-label": translations.clearTriggerLabel,
        "data-invalid": dataAttr(rootState.invalid),
        disabled: rootState.disabled,
        hidden: !computed("hasSelectedItems"),
        dir: prop("dir"),
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          send({ type: "CLEAR.CLICK", src: "clear-trigger" })
        },
      })
    },

    getScrollArrowProps(props: ScrollArrowProps) {
      const { placement } = props
      const isTop = placement === "top"
      const visible = isTop ? scrollTopArrowVisible : scrollBottomArrowVisible
      const enabled = visible && scrollArrowsEnabled

      return normalize.element({
        ...parts.scrollArrow.attrs(scope.id),
        dir: prop("dir"),
        "data-placement": placement,
        "data-state": enabled ? "visible" : "hidden",
        "aria-hidden": true,
        hidden: !enabled,
        onMouseMove(event) {
          if (!enabled) return
          if (event.movementX === 0 && event.movementY === 0) return
          send({ type: "SCROLL_ARROW.POINTER_MOVE", placement })
        },
        onMouseLeave() {
          send({ type: "SCROLL_ARROW.POINTER_LEAVE", placement })
        },
      })
    },

    getHiddenSelectProps() {
      const value = context.get("value")
      const defaultValue = prop("multiple") ? value : value?.[0]

      const handleChange = (e: { currentTarget: HTMLSelectElement; nativeEvent?: Event }) => {
        const evt = getNativeEvent(e)
        if (isInternalChangeEvent(evt)) return
        send({ type: "VALUE.SET", value: getSelectedValues(e.currentTarget), src: "autofill" })
      }

      const rootState = getRootState()
      return normalize.select({
        name: prop("name"),
        form: prop("form"),
        disabled: rootState.disabled,
        multiple: prop("multiple"),
        required: rootState.required,
        "aria-hidden": true,
        id: dom.getHiddenSelectId(scope),
        defaultValue,
        style: visuallyHiddenStyle,
        tabIndex: -1,
        autoComplete: prop("autoComplete"),
        onChange: handleChange,
        onInput: handleChange,
        onClick(event) {
          // A label forwards its click to this select. Keep the browser's picker closed.
          event.preventDefault()
        },
        // Some browser extensions will focus the hidden select.
        // Let's forward the focus to the trigger.
        onFocus() {
          dom.getTriggerEl(scope)?.focus({ preventScroll: true })
        },
        "aria-labelledby": labelId,
      })
    },

    getPositionerProps() {
      return normalize.element({
        ...parts.positioner.attrs(scope.id),
        dir: prop("dir"),
        ...getDismissableLayerAttrs(layer),
        style: {
          ...popperStyles.floating,
          transform: aligned ? "none" : popperStyles.floating.transform,
          ...(alignStyles ?? {}),
          ...getDismissableLayerStyle(layer),
        },
      })
    },

    getContentState,
    getContentProps() {
      const contentState = getContentState()
      return normalize.element({
        hidden: !contentState.open,
        dir: prop("dir"),
        id: dom.getContentId(scope),
        role: isDialogPopup ? "dialog" : "presentation",
        ...parts.content.attrs(scope.id),
        "data-state": contentState.open ? "open" : "closed",
        "data-placement": contentState.placement,
        "data-align-with-trigger": dataAttr(aligned),
        "data-side": contentState.side,
        "data-align": contentState.align,
        "aria-labelledby": isDialogPopup ? labelId : undefined,
        ...getDismissableLayerAttrs(layer),
        style: getDismissableLayerStyle(layer, { pointerEvents: true }),
        onKeyDown(event) {
          if (!interactive) return
          if (event.defaultPrevented || isComposingEvent(event)) return
          if (!contains(event.currentTarget, getEventTarget(event))) return

          if (event.key === "Tab") {
            if (isValidTabEvent(event)) return
            event.preventDefault()
            send({ type: "CONTENT.TAB", shiftKey: event.shiftKey, restoreFocus: false, src: "tab-key" })
            return
          }

          const target = getEventTarget<Element>(event)

          const keyMap: EventKeyMap = {
            ArrowUp(event) {
              event.preventDefault()
              send({ type: "CONTENT.ARROW_UP" })
            },
            ArrowDown(event) {
              event.preventDefault()
              send({ type: "CONTENT.ARROW_DOWN" })
            },
            Home(event) {
              if (isEditableElement(target)) return
              event.preventDefault()
              send({ type: "CONTENT.HOME" })
            },
            End(event) {
              if (isEditableElement(target)) return
              event.preventDefault()
              send({ type: "CONTENT.END" })
            },
            PageDown(event) {
              event.preventDefault()
              send({ type: "CONTENT.PAGE_DOWN" })
            },
            PageUp(event) {
              event.preventDefault()
              send({ type: "CONTENT.PAGE_UP" })
            },
            Enter(event) {
              event.preventDefault()
              if (isHighlightedItemDisabled()) return
              send({ type: "ITEM.CLICK", src: getItemClickSrc(context.get("highlightedValue")) })
            },
            Space(event) {
              if (isEditableElement(target)) return
              event.preventDefault()
              // Read at keydown: the search ends on a timer, without a re-render
              if (computed("isTypingAhead")) {
                send({ type: "CONTENT.TYPEAHEAD", key: event.key })
              } else {
                keyMap.Enter?.(event)
              }
            },
          }

          const exec = keyMap[getEventKey(event)]

          if (exec) {
            exec(event)
            return
          }

          if (isEditableElement(target)) return

          if (isTypeaheadKey(event)) {
            send({ type: "CONTENT.TYPEAHEAD", key: event.key })
            event.preventDefault()
          }
        },
      })
    },

    getInputProps() {
      return normalize.input({
        ...parts.input.attrs(scope.id),
        id: dom.getInputId(scope),
        type: "text",
        role: "searchbox",
        autoComplete: "off",
        autoCorrect: "off",
        spellCheck: "false",
        dir: prop("dir"),
        disabled,
        "aria-autocomplete": "list",
        "aria-controls": dom.getListId(scope),
        "aria-activedescendant": ariaActiveDescendant,
        onFocus() {
          send({ type: "INPUT.FOCUS" })
        },
        onKeyDown(event) {
          if (event.defaultPrevented || isComposingEvent(event)) return
          const hasValue = event.currentTarget.value !== ""
          const modified = event.shiftKey || event.ctrlKey || event.altKey || event.metaKey

          const keyMap: Record<string, (() => boolean) | undefined> = {
            // Home and End move the caret unless the input is empty
            Home() {
              if (modified || hasValue) return false
              send({ type: "CONTENT.HOME" })
              return true
            },
            End() {
              if (modified || hasValue) return false
              send({ type: "CONTENT.END" })
              return true
            },
            Tab() {
              if (!event.shiftKey) return false
              send({ type: "CLOSE", src: "tab-key" })
              return true
            },
          }

          const exec = keyMap[getEventKey(event, { dir: prop("dir") })]
          if (exec?.()) {
            event.preventDefault()
            event.stopPropagation()
          }
        },
      })
    },

    getEmptyProps() {
      return normalize.element({
        ...parts.empty.attrs(scope.id),
        dir: prop("dir"),
        role: "status",
        "aria-live": "polite",
        "aria-atomic": true,
      })
    },

    getListProps() {
      return normalize.element({
        ...parts.list.attrs(scope.id),
        id: dom.getListId(scope),
        role: "listbox",
        // Real focus: the focused item stands in for the list, so Tab leaves the select
        tabIndex: inputFocused || !virtualFocus ? -1 : 0,
        dir: prop("dir"),
        "aria-labelledby": labelId,
        "aria-activedescendant": inputFocused || !virtualFocus ? undefined : ariaActiveDescendant,
        "aria-multiselectable": prop("multiple") ? true : undefined,
        "data-activedescendant": ariaActiveDescendant,
        onFocus(event) {
          if (virtualFocus || getEventTarget(event) !== event.currentTarget) return
          send({ type: "LIST.FOCUS" })
        },
      })
    },
  }
}

const getSelectedValues = (el: HTMLSelectElement) => {
  return el.multiple ? Array.from(el.selectedOptions, (o) => o.value) : el.value ? [el.value] : []
}

function getItemClickSrc(highlightedValue: string | null) {
  return highlightedValue === SELECT_ALL_VALUE ? "select-all" : "item-select"
}
