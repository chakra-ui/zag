import {
  ariaAttr,
  dataAttr,
  getEventKey,
  getNativeEvent,
  isComposingEvent,
  isLeftClick,
  isModifierKey,
  isSafari,
  visuallyHiddenStyle,
} from "@zag-js/dom-query"
import { isInternalChangeEvent } from "@zag-js/dom-query/form"
import { isFocusVisible } from "@zag-js/dom-query/focus-visible"
import type { EventKeyMap, NormalizeProps, Orientation, PropTypes, Rect } from "@zag-js/types"
import { toPx } from "@zag-js/utils/number"
import { parts } from "./segmented-control.anatomy"
import * as dom from "./segmented-control.dom"
import type {
  ItemProps,
  ItemState,
  RootState,
  SegmentedControlApi,
  SegmentedControlService,
} from "./segmented-control.types"

export function connect<T extends PropTypes>(
  service: SegmentedControlService,
  normalize: NormalizeProps<T>,
): SegmentedControlApi<T> {
  const { context, send, computed, prop, scope } = service
  const rendered = context.get("rendered")

  const value = context.get("value")
  const groupDisabled = computed("isDisabled")
  const groupInvalid = !!prop("invalid")
  const readOnly = !!prop("readOnly")
  const orientation = prop("orientation")
  const tabStopValue = context.get("tabStopValue") ?? value
  const toolbar = prop("toolbar")
  const indicatorValue = computed("indicatorValue")

  // Server render, or the indicator hasn't been measured yet (e.g. inside a hidden panel)
  function isIndicatorPending() {
    const rect = context.get("indicatorRect")
    return context.get("ssr") || (rect != null && isRectEmpty(rect))
  }

  function getRootState(): RootState {
    return {
      disabled: groupDisabled,
      invalid: groupInvalid,
      required: !!prop("required"),
      readOnly,
      orientation,
    }
  }

  function getItemState(props: ItemProps): ItemState {
    return {
      value: props.value,
      invalid: !!props.invalid || groupInvalid,
      disabled: !!props.disabled || groupDisabled,
      checked: value === props.value,
      focused: context.get("focusedValue") === props.value,
      focusVisible: context.get("focusVisibleValue") === props.value,
      hovered: context.get("hoveredValue") === props.value,
      active: context.get("activeValue") === props.value,
    }
  }

  function getItemDataAttrs(itemState: ItemState) {
    return {
      "data-value": itemState.value,
      "data-state": itemState.checked ? "checked" : "unchecked",
      "data-focus": dataAttr(itemState.focused),
      "data-focus-visible": dataAttr(itemState.focusVisible),
      "data-hover": dataAttr(itemState.hovered),
      "data-active": dataAttr(itemState.active),
      "data-disabled": dataAttr(itemState.disabled),
      "data-invalid": dataAttr(itemState.invalid),
      "data-readonly": dataAttr(readOnly),
      "data-orientation": orientation,
      "data-indicator-pending": dataAttr(isIndicatorPending()),
    }
  }

  const focus = () => {
    dom.getItemEl(scope, tabStopValue)?.focus()
  }

  return {
    focus,
    value,
    setValue(value) {
      send({ type: "VALUE.SET", value })
    },
    clearValue() {
      send({ type: "VALUE.SET", value: null })
    },

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        id: dom.getRootId(scope),
        role: "radiogroup",
        dir: prop("dir"),
        "aria-labelledby": prop("field")?.labelId ?? (rendered.label ? dom.getLabelId(scope) : undefined),
        "aria-describedby": prop("field")?.ariaDescribedby,
        "aria-required": rootState.required || undefined,
        "aria-disabled": rootState.disabled || undefined,
        "aria-readonly": rootState.readOnly || undefined,
        "aria-invalid": rootState.invalid || undefined,
        "aria-orientation": orientation,
        "data-orientation": orientation,
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        "data-required": dataAttr(rootState.required),
        "data-readonly": dataAttr(rootState.readOnly),
        style: {
          position: "relative",
        },
        onPointerLeave() {
          if (context.get("previewValue") == null) return
          send({ type: "ROOT.POINTER_LEAVE" })
        },
      })
    },

    getLabelProps() {
      return normalize.element({
        ...parts.label.attrs(scope.id),
        id: dom.getLabelId(scope),
        dir: prop("dir"),
        "data-orientation": orientation,
        "data-disabled": dataAttr(groupDisabled),
        "data-invalid": dataAttr(groupInvalid),
        "data-required": dataAttr(prop("required")),
        onClick: focus,
      })
    },

    getItemState,

    getItemProps(props) {
      const itemState = getItemState(props)

      return normalize.button({
        ...parts.item.attrs(scope.id),
        ...getItemDataAttrs(itemState),
        id: dom.getItemId(scope, props.value),
        type: "button",
        role: "radio",
        dir: prop("dir"),
        disabled: toolbar ? undefined : itemState.disabled,
        "aria-disabled": toolbar ? ariaAttr(itemState.disabled) : undefined,
        tabIndex: toolbar ? undefined : tabStopValue === props.value ? 0 : -1,
        "aria-checked": itemState.checked,
        "aria-labelledby": dom.getItemTextId(scope, props.value),
        "aria-invalid": itemState.invalid || undefined,
        onPointerMove(event) {
          if (itemState.disabled || itemState.hovered) return
          send({ type: "ITEM.POINTER_MOVE", value: props.value, pointerType: event.pointerType })
        },
        onPointerLeave() {
          if (itemState.disabled) return
          send({ type: "ITEM.POINTER_LEAVE" })
        },
        onPointerDown(event) {
          if (itemState.disabled || !isLeftClick(event)) return
          send({ type: "ITEM.PRESS", value: props.value })
        },
        onPointerUp() {
          if (itemState.disabled) return
          send({ type: "ITEM.RELEASE" })
        },
        onClick(event) {
          if (itemState.disabled) return
          // Safari doesn't focus buttons on click
          if (isSafari()) event.currentTarget.focus()
          send({ type: "ITEM.CLICK", value: props.value })
        },
        onFocus() {
          send({ type: "ITEM.FOCUS", value: props.value, focusVisible: isFocusVisible() })
        },
        onBlur() {
          send({ type: "ITEM.BLUR" })
        },
        onKeyDown(event) {
          if (event.defaultPrevented || itemState.disabled) return
          if (isComposingEvent(event) || isModifierKey(event)) return

          const keyMap: EventKeyMap = {
            ArrowRight() {
              send({ type: "FOCUS.MOVE", to: "next" })
            },
            ArrowDown() {
              send({ type: "FOCUS.MOVE", to: "next" })
            },
            ArrowLeft() {
              send({ type: "FOCUS.MOVE", to: "prev" })
            },
            ArrowUp() {
              send({ type: "FOCUS.MOVE", to: "prev" })
            },
            Home() {
              send({ type: "FOCUS.MOVE", to: "first" })
            },
            End() {
              send({ type: "FOCUS.MOVE", to: "last" })
            },
          }

          // Left and right swap in RTL, in either orientation
          const key = getEventKey(event, { dir: prop("dir") })
          if (toolbar && isToolbarKey(key, toolbar.orientation)) return
          const exec = keyMap[key]
          if (!exec) return

          event.preventDefault()
          exec(event)
        },
      })
    },

    getItemTextProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemText.attrs(scope.id),
        ...getItemDataAttrs(itemState),
        id: dom.getItemTextId(scope, props.value),
        dir: prop("dir"),
      })
    },

    getIndicatorProps() {
      const rect = context.get("indicatorRect")
      const horizontal = orientation === "horizontal"

      return normalize.element({
        ...parts.indicator.attrs(scope.id),
        id: dom.getIndicatorId(scope),
        dir: prop("dir"),
        hidden: indicatorValue == null || isRectEmpty(rect),
        "data-hover": dataAttr(indicatorValue !== value),
        "data-disabled": dataAttr(groupDisabled),
        "data-orientation": orientation,
        "data-instant": dataAttr(context.get("indicatorInstant")),
        style: {
          "--left": toPx(rect?.x),
          "--top": toPx(rect?.y),
          "--width": toPx(rect?.width),
          "--height": toPx(rect?.height),
          position: "absolute",
          [horizontal ? "left" : "top"]: horizontal ? "var(--left)" : "var(--top)",
        },
      })
    },

    getHiddenInputProps() {
      const handleChange = (event: { currentTarget: HTMLInputElement; nativeEvent?: Event }) => {
        if (isInternalChangeEvent(getNativeEvent(event))) return
        if (readOnly) return
        send({ type: "VALUE.SET", value: event.currentTarget.value || null })
      }

      return normalize.input({
        ...parts.hiddenInput.attrs(scope.id),
        id: dom.getHiddenInputId(scope),
        type: "text",
        name: prop("name"),
        form: prop("form"),
        required: prop("required"),
        disabled: groupDisabled,
        defaultValue: value ?? "",
        tabIndex: -1,
        "aria-hidden": true,
        style: visuallyHiddenStyle,
        onChange: handleChange,
        onInput: handleChange,
        // Invalid submit, autofill or an extension focuses the input; hand focus to the items
        onFocus: focus,
      })
    },
  }
}

const isRectEmpty = (rect: Rect | null) => rect == null || (rect.width === 0 && rect.height === 0)

function isToolbarKey(key: string, orientation: Orientation) {
  if (key === "Home" || key === "End") return true
  if (orientation === "horizontal") return key === "ArrowLeft" || key === "ArrowRight"
  return key === "ArrowUp" || key === "ArrowDown"
}
