import { ariaAttr, dataAttr, getEventMove, getEventPoint, getNativeEvent, isLeftClick } from "@zag-js/dom-query"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { getLastAngle } from "@zag-js/utils/geometry"
import { parts } from "./angle-slider.anatomy"
import * as dom from "./angle-slider.dom"
import type { AngleSliderApi, AngleSliderService, MarkerProps, MarkerState, RootState } from "./angle-slider.types"
import { getAngle, getDisplayAngle } from "./angle-slider.utils"

export function connect<T extends PropTypes>(
  service: AngleSliderService,
  normalize: NormalizeProps<T>,
): AngleSliderApi<T> {
  const { state, send, context, prop, computed, scope } = service

  const dragging = state.matches("dragging")

  const value = context.get("value")
  const valueAsDegree = computed("valueAsDegree")
  const dir = prop("dir")
  const displayAngle = getDisplayAngle(value, dir)

  const disabled = computed("disabled")
  const invalid = !!prop("invalid")
  const readOnly = !!prop("readOnly")
  const interactive = computed("interactive")

  const ariaLabel = prop("aria-label")
  const ariaLabelledBy = prop("aria-labelledby")

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return { disabled, invalid, readOnly }
  }

  function getMarkerState(props: MarkerProps): MarkerState {
    const { value: markerValue } = props
    let markerState: MarkerState["state"]

    if (markerValue < value) {
      markerState = "under-value"
    } else if (markerValue > value) {
      markerState = "over-value"
    } else {
      markerState = "at-value"
    }

    return { value: markerValue, disabled, invalid, state: markerState }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    value,
    valueAsDegree,
    dragging,
    setValue(value) {
      send({ type: "VALUE.SET", value, src: "script" })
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
        style: {
          "--value": value,
          "--angle": `${displayAngle}deg`,
        },
      })
    },

    getLabelProps() {
      const rootState = getRootState()
      return normalize.label({
        ...parts.label.attrs(scope.id),
        id: dom.getLabelId(scope),
        htmlFor: dom.getHiddenInputId(scope),
        dir: prop("dir"),
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        "data-readonly": dataAttr(rootState.readOnly),
        onClick(event) {
          if (!interactive) return
          event.preventDefault()
          dom.getThumbEl(scope)?.focus({ focusVisible: false })
        },
      })
    },

    getHiddenInputProps() {
      return normalize.input({
        ...parts.hiddenInput.attrs(scope.id),
        type: "hidden",
        value,
        name: prop("name"),
        disabled,
        id: dom.getHiddenInputId(scope),
        dir: prop("dir"),
      })
    },

    getControlProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.control.attrs(scope.id),
        role: "presentation",
        dir: prop("dir"),
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        "data-readonly": dataAttr(rootState.readOnly),
        onPointerDown(event) {
          if (!interactive) return
          if (!isLeftClick(event)) return

          const point = getEventPoint(event)
          const controlEl = event.currentTarget

          // Check if pointer is over the thumb (if thumb exists)
          const thumbEl = dom.getThumbEl(scope)
          const composedPath = getNativeEvent(event).composedPath()
          const isOverThumb = thumbEl && composedPath.includes(thumbEl)

          let angularOffset = null
          if (isOverThumb) {
            const clickAngle = getAngle(controlEl, point, dir)
            angularOffset = clickAngle - value
          }

          send({
            type: "CONTROL.POINTER_DOWN",
            point,
            angularOffset,
            pointerId: event.pointerId,
            src: isOverThumb ? "drag" : "track-click",
          })
          event.stopPropagation()
        },
        style: {
          touchAction: "none",
          userSelect: "none",
          WebkitUserSelect: "none",
        },
      })
    },

    getThumbProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.thumb.attrs(scope.id),
        id: dom.getThumbId(scope),
        role: "slider",
        dir: prop("dir"),
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledBy ?? prop("field")?.labelId ?? dom.getLabelId(scope),
        "aria-describedby": prop("field")?.ariaDescribedby,
        "aria-disabled": ariaAttr(rootState.disabled),
        "aria-invalid": ariaAttr(rootState.invalid),
        "aria-readonly": ariaAttr(rootState.readOnly),
        "aria-valuemax": getLastAngle(prop("step")),
        "aria-valuemin": 0,
        "aria-valuenow": value,
        "aria-valuetext": prop("getAriaValueText")?.({ value }) ?? `${value}°`,
        tabIndex: rootState.readOnly || interactive ? 0 : undefined,
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        "data-readonly": dataAttr(rootState.readOnly),
        onFocus() {
          send({ type: "THUMB.FOCUS" })
        },
        onBlur() {
          send({ type: "THUMB.BLUR" })
        },
        onKeyDown(event) {
          if (!interactive) return

          const move = getEventMove(event, { dir: prop("dir") })
          if (!move) return

          if ("bound" in move) {
            send({ type: move.bound === "min" ? "THUMB.HOME" : "THUMB.END", src: "keyboard" })
          } else {
            const step = move.size === "large" ? prop("step") * 10 : prop("step")
            send({ type: move.direction > 0 ? "THUMB.ARROW_INC" : "THUMB.ARROW_DEC", step, src: "keyboard" })
          }
          event.preventDefault()
        },
        style: {
          rotate: `var(--angle)`,
        },
      })
    },

    getValueTextProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.valueText.attrs(scope.id),
        dir: prop("dir"),
        "data-invalid": dataAttr(rootState.invalid),
      })
    },

    getMarkerGroupProps() {
      return normalize.element({
        ...parts.markerGroup.attrs(scope.id),
        dir: prop("dir"),
      })
    },

    getMarkerState,
    getMarkerProps(props) {
      const markerState = getMarkerState(props)
      const markerDisplayAngle = getDisplayAngle(props.value, dir)

      return normalize.element({
        ...parts.marker.attrs(scope.id),
        dir: prop("dir"),
        "data-value": markerState.value,
        "data-state": markerState.state,
        "data-disabled": dataAttr(markerState.disabled),
        "data-invalid": dataAttr(markerState.invalid),
        style: {
          "--marker-value": props.value,
          "--marker-display-value": markerDisplayAngle,
          rotate: `calc(var(--marker-display-value) * 1deg)`,
        },
      })
    },
  }
}
