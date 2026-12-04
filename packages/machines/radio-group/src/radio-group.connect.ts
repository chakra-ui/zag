import { dataAttr, isLeftClick, isSafari, visuallyHiddenStyle } from "@zag-js/dom-query"
import { isFocusVisible } from "@zag-js/dom-query/focus-visible"
import type { NormalizeProps, PropTypes, Rect } from "@zag-js/types"
import { toPx } from "@zag-js/utils/number"
import { parts } from "./radio-group.anatomy"
import * as dom from "./radio-group.dom"
import type { ItemProps, ItemState, RadioGroupApi, RadioGroupService, RootState } from "./radio-group.types"

export function connect<T extends PropTypes>(
  service: RadioGroupService,
  normalize: NormalizeProps<T>,
): RadioGroupApi<T> {
  const { context, send, computed, prop, scope } = service
  const rendered = context.get("rendered")

  const groupDisabled = computed("isDisabled")
  const groupInvalid = !!prop("invalid")
  const readOnly = !!prop("readOnly")

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return {
      disabled: groupDisabled,
      invalid: groupInvalid,
      required: !!prop("required"),
      readOnly,
      orientation: prop("orientation"),
    }
  }

  function getItemState(props: ItemProps): ItemState {
    return {
      value: props.value,
      invalid: !!props.invalid || !!groupInvalid,
      disabled: !!props.disabled || groupDisabled,
      checked: context.get("value") === props.value,
      focused: context.get("focusedValue") === props.value,
      focusVisible: context.get("focusVisibleValue") === props.value,
      hovered: context.get("hoveredValue") === props.value,
      active: context.get("activeValue") === props.value,
    }
  }

  // Server render, or the indicator hasn't been measured yet (e.g. inside a hidden panel)
  const indicatorRect = context.get("indicatorRect")
  const indicatorPending = context.get("ssr") || (indicatorRect != null && isRectEmpty(indicatorRect))

  function getItemDataAttrs<T extends ItemProps>(props: T) {
    const itemState = getItemState(props)
    return {
      "data-focus": dataAttr(itemState.focused),
      "data-focus-visible": dataAttr(itemState.focusVisible),
      "data-disabled": dataAttr(itemState.disabled),
      "data-readonly": dataAttr(readOnly),
      "data-state": itemState.checked ? "checked" : "unchecked",
      "data-hover": dataAttr(itemState.hovered),
      "data-invalid": dataAttr(itemState.invalid),
      "data-orientation": prop("orientation"),
      "data-indicator-pending": dataAttr(indicatorPending),
    }
  }

  const focus = () => {
    const nodeToFocus = dom.getFirstEnabledAndCheckedInputEl(scope) ?? dom.getFirstEnabledInputEl(scope)
    nodeToFocus?.focus()
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    focus,
    value: context.get("value"),
    setValue(value) {
      send({ type: "SET_VALUE", value, isTrusted: false })
    },
    clearValue() {
      send({ type: "SET_VALUE", value: null, isTrusted: false })
    },

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        role: "radiogroup",
        "aria-labelledby": prop("field")?.labelId ?? (rendered.label ? dom.getLabelId(scope) : undefined),
        "aria-describedby": prop("field")?.ariaDescribedby,
        "aria-required": rootState.required || undefined,
        "aria-disabled": rootState.disabled || undefined,
        "aria-readonly": rootState.readOnly || undefined,
        "data-orientation": rootState.orientation,
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        "data-required": dataAttr(rootState.required),
        "aria-orientation": rootState.orientation,
        dir: prop("dir"),
        style: {
          position: "relative",
        },
      })
    },

    getLabelProps() {
      return normalize.element({
        ...parts.label.attrs(scope.id),
        dir: prop("dir"),
        "data-orientation": prop("orientation"),
        "data-disabled": dataAttr(groupDisabled),
        "data-invalid": dataAttr(groupInvalid),
        "data-required": dataAttr(prop("required")),
        id: dom.getLabelId(scope),
        onClick: focus,
      })
    },

    getItemState,

    getItemProps(props) {
      const itemState = getItemState(props)

      return normalize.label({
        ...parts.item.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getItemId(scope, props.value),
        htmlFor: dom.getItemHiddenInputId(scope, props.value),
        ...getItemDataAttrs(props),
        onPointerMove() {
          if (itemState.disabled) return
          if (itemState.hovered) return
          send({ type: "SET_HOVERED", value: props.value, hovered: true })
        },
        onPointerLeave() {
          if (itemState.disabled) return
          send({ type: "SET_HOVERED", value: null })
        },
        onPointerDown(event) {
          if (itemState.disabled) return
          if (!isLeftClick(event)) return
          // On pointerdown, the input blurs and returns focus to the `body`,
          // we need to prevent this.
          if (itemState.focused && event.pointerType === "mouse") {
            event.preventDefault()
          }
          send({ type: "SET_ACTIVE", value: props.value, active: true })
        },
        onPointerUp() {
          if (itemState.disabled) return
          send({ type: "SET_ACTIVE", value: null })
        },
        onClick() {
          if (!itemState.disabled && isSafari()) {
            dom.getItemHiddenInputEl(scope, props.value)?.focus()
          }
        },
      })
    },

    getItemTextProps(props) {
      return normalize.element({
        ...parts.itemText.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getItemLabelId(scope, props.value),
        ...getItemDataAttrs(props),
      })
    },

    getItemControlProps(props) {
      const itemState = getItemState(props)

      return normalize.element({
        ...parts.itemControl.attrs(scope.id),
        dir: prop("dir"),
        "data-active": dataAttr(itemState.active),
        "aria-hidden": true,
        ...getItemDataAttrs(props),
      })
    },

    getItemHiddenInputProps(props) {
      const itemState = getItemState(props)

      return normalize.input({
        id: dom.getItemHiddenInputId(scope, props.value),
        type: "radio",
        name: prop("name") || prop("id"),
        form: prop("form"),
        value: props.value,
        required: prop("required"),
        "aria-labelledby": dom.getItemLabelId(scope, props.value),
        "aria-invalid": itemState.invalid || undefined,
        onClick(event) {
          if (readOnly) {
            event.preventDefault()
            return
          }

          if (event.currentTarget.checked) {
            send({ type: "SET_VALUE", value: props.value, isTrusted: true })
          }
        },
        onBlur() {
          send({ type: "SET_FOCUSED", value: null, focused: false, focusVisible: false })
        },
        onFocus() {
          const focusVisible = isFocusVisible()
          send({ type: "SET_FOCUSED", value: props.value, focused: true, focusVisible })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (event.key === " ") {
            send({ type: "SET_ACTIVE", value: props.value, active: true })
          }
        },
        onKeyUp(event) {
          if (event.defaultPrevented) return
          if (event.key === " ") {
            send({ type: "SET_ACTIVE", value: null })
          }
        },
        disabled: itemState.disabled,
        defaultChecked: itemState.checked,
        style: visuallyHiddenStyle,
      })
    },

    getIndicatorProps() {
      const rect = context.get("indicatorRect")

      return normalize.element({
        ...parts.indicator.attrs(scope.id),
        dir: prop("dir"),
        hidden: context.get("value") == null || isRectEmpty(rect),
        "data-disabled": dataAttr(groupDisabled),
        "data-orientation": prop("orientation"),
        "data-instant": dataAttr(context.get("indicatorInstant")),
        style: {
          "--left": toPx(rect?.x),
          "--top": toPx(rect?.y),
          "--width": toPx(rect?.width),
          "--height": toPx(rect?.height),
          position: "absolute",
          [prop("orientation") === "horizontal" ? "left" : "top"]:
            prop("orientation") === "horizontal" ? "var(--left)" : "var(--top)",
        },
      })
    },
  }
}

const isRectEmpty = (rect: Rect | null) =>
  rect == null || (rect.width === 0 && rect.height === 0 && rect.x === 0 && rect.y === 0)
