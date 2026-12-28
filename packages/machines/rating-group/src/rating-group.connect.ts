import { ariaAttr, dataAttr, getEventKey, getEventPoint, getRelativePoint, isLeftClick } from "@zag-js/dom-query"
import type { EventKeyMap, NormalizeProps, PropTypes, Required } from "@zag-js/types"
import { clampValue } from "@zag-js/utils/number"
import { mergeWithDefault } from "@zag-js/utils/object"
import * as dom from "./rating-group.dom"
import { parts } from "./rating-group.anatomy"
import type {
  IntlTranslations,
  ItemProps,
  ItemState,
  RootState,
  RatingGroupApi,
  RatingGroupService,
} from "./rating-group.types"

const defaultTranslations: Required<IntlTranslations> = {
  ratingValueText: (index) => `${index} stars`,
}

export function connect<T extends PropTypes>(
  service: RatingGroupService,
  normalize: NormalizeProps<T>,
): RatingGroupApi<T> {
  const { context, send, prop, scope, computed } = service

  const interactive = computed("isInteractive")
  const disabled = computed("isDisabled")
  const readOnly = !!prop("readOnly")
  const required = !!prop("required")
  const invalid = !!prop("invalid")
  const value = context.get("value")
  const hoveredValue = context.get("hoveredValue")
  const translations = mergeWithDefault(defaultTranslations, prop("translations"))

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return { disabled, readOnly, required, invalid }
  }

  function getItemState(props: ItemProps): ItemState {
    const currentValue = computed("isHovering") ? hoveredValue : value
    const equal = Math.ceil(currentValue) === props.index
    const fill = clampValue(currentValue - (props.index - 1), 0, 1)

    return {
      ...getRootState(),
      highlighted: fill > 0,
      fill,
      checked: equal || (value <= 0 && props.index === 1),
    }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    hovering: computed("isHovering"),
    value,
    hoveredValue,
    count: prop("count"),
    items: Array.from({ length: prop("count") }).map((_, index) => index + 1),

    setValue(value) {
      send({ type: "VALUE.SET", value, src: "script" })
    },
    clearValue() {
      send({ type: "VALUE.CLEAR", src: "script" })
    },
    focus() {
      if (disabled) return
      dom.getItemEl(scope, Math.max(1, value))?.focus({ preventScroll: true })
    },

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        "data-readonly": dataAttr(rootState.readOnly),
      })
    },

    getHiddenInputProps() {
      const rootState = getRootState()
      return normalize.input({
        ...parts.hiddenInput.attrs(scope.id),
        name: prop("name"),
        form: prop("form"),
        type: "text",
        hidden: true,
        disabled: rootState.disabled,
        readOnly: rootState.readOnly,
        required: rootState.required,
        id: dom.getHiddenInputId(scope),
        defaultValue: value < 0 ? "" : value,
      })
    },

    getLabelProps() {
      const rootState = getRootState()
      return normalize.label({
        ...parts.label.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getLabelId(scope),
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        "data-required": dataAttr(rootState.required),
        htmlFor: dom.getHiddenInputId(scope),
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          event.preventDefault()
          const radioEl = dom.getItemEl(scope, Math.max(1, context.get("value")))
          radioEl?.focus({ preventScroll: true, focusVisible: false })
        },
      })
    },

    getControlProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.control.attrs(scope.id),
        dir: prop("dir"),
        role: "radiogroup",
        "aria-orientation": "horizontal",
        "aria-labelledby": prop("field")?.labelId ?? dom.getLabelId(scope),
        "aria-describedby": prop("field")?.ariaDescribedby,
        "aria-readonly": ariaAttr(rootState.readOnly),
        "aria-invalid": ariaAttr(rootState.invalid),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        onPointerMove(event) {
          if (!interactive) return
          if (event.pointerType === "touch") return
          send({ type: "CONTROL.POINTER_MOVE" })
        },
        onPointerLeave(event) {
          if (!interactive) return
          if (event.pointerType === "touch") return
          send({ type: "CONTROL.POINTER_LEAVE" })
        },
      })
    },

    getItemState,

    getItemProps(props) {
      const { index } = props
      const itemState = getItemState(props)
      const checked = Math.ceil(value) === index
      const valueText = translations.ratingValueText(checked ? value : index)

      return normalize.element({
        ...parts.item.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getItemId(scope, index.toString()),
        role: "radio",
        tabIndex: (() => {
          if (itemState.readOnly) return itemState.checked ? 0 : undefined
          if (itemState.disabled) return undefined
          return itemState.checked ? 0 : -1
        })(),
        "aria-roledescription": "rating",
        "aria-label": valueText,
        "aria-disabled": itemState.disabled,
        "data-disabled": dataAttr(itemState.disabled),
        "data-invalid": dataAttr(itemState.invalid),
        "data-readonly": dataAttr(itemState.readOnly),
        "aria-setsize": prop("count"),
        "aria-checked": checked,
        "data-checked": dataAttr(itemState.checked),
        "aria-posinset": index,
        "data-highlighted": dataAttr(itemState.highlighted),
        style: {
          "--rating-group-item-fill": `${itemState.fill * 100}%`,
        },
        onPointerDown(event) {
          if (!interactive) return
          if (!isLeftClick(event)) return
          event.preventDefault()
        },
        onPointerMove(event) {
          if (!interactive) return
          if (event.pointerType === "touch") return
          const point = getEventPoint(event)
          const relativePoint = getRelativePoint(point, event.currentTarget)
          const percentX = relativePoint.getPercentValue({
            orientation: "horizontal",
            dir: prop("dir"),
          })
          send({ type: "ITEM.POINTER_MOVE", index, percent: percentX })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (!interactive) return

          const keyMap: EventKeyMap = {
            ArrowLeft() {
              send({ type: "VALUE.DECREMENT", src: "keyboard" })
            },
            ArrowRight() {
              send({ type: "VALUE.INCREMENT", src: "keyboard" })
            },
            ArrowUp() {
              send({ type: "VALUE.DECREMENT", src: "keyboard" })
            },
            ArrowDown() {
              send({ type: "VALUE.INCREMENT", src: "keyboard" })
            },
            Space() {
              send({ type: "ITEM.SELECT", value: index, src: "keyboard" })
            },
            Home() {
              send({ type: "VALUE.FIRST", src: "keyboard" })
            },
            End() {
              send({ type: "VALUE.LAST", src: "keyboard" })
            },
          }

          const key = getEventKey(event, { dir: prop("dir") })
          const exec = keyMap[key]

          if (exec) {
            event.preventDefault()
            exec(event)
          }
        },
        onClick() {
          if (!interactive) return
          // the hovered value carries the fraction of the clicked star
          const hovered = context.get("hoveredValue")
          const value = Math.ceil(hovered) === index ? hovered : index
          send({ type: "ITEM.CLICK", value, src: "item-click", focusVisible: false })
        },
        onFocus() {
          if (!interactive) return
          send({ type: "ITEM.FOCUS" })
        },
        onBlur() {
          if (!interactive) return
          send({ type: "ITEM.BLUR" })
        },
      })
    },
  }
}
