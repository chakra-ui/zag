import { ariaAttr, dataAttr, getEventTarget, getRelativePoint, isLeftClick, isModifierKey } from "@zag-js/dom-query"
import type { NormalizeProps, PropTypes, Required } from "@zag-js/types"
import { mergeWithDefault } from "@zag-js/utils/object"
import { parts } from "./signature-pad.anatomy"
import * as dom from "./signature-pad.dom"
import type { IntlTranslations, RootState, SignaturePadApi, SignaturePadService } from "./signature-pad.types"

const defaultTranslations: Required<IntlTranslations> = {
  control: "signature pad",
  clearTrigger: "clear signature",
}

export function connect<T extends PropTypes>(
  service: SignaturePadService,
  normalize: NormalizeProps<T>,
): SignaturePadApi<T> {
  const { state, send, prop, computed, context, scope } = service

  const drawing = state.matches("drawing")
  const empty = computed("isEmpty")
  const interactive = computed("isInteractive")
  const disabled = !!prop("disabled")
  const readOnly = !!prop("readOnly")
  const required = !!prop("required")
  const invalid = !!prop("invalid")

  const translations = mergeWithDefault(defaultTranslations, prop("translations"))

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return { disabled, readOnly, required, invalid, drawing, empty }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    empty: empty,
    drawing: drawing,
    currentPath: context.get("currentPath"),
    paths: context.get("paths"),
    clear() {
      send({ type: "CLEAR" })
    },

    getDataUrl(type, quality) {
      if (computed("isEmpty")) return Promise.resolve("")
      return dom.getDataUrl(scope, { type, quality })
    },

    getRootState,

    getLabelProps() {
      const rootState = getRootState()
      return normalize.label({
        ...parts.label.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(rootState.disabled),
        "data-invalid": dataAttr(rootState.invalid),
        "data-required": dataAttr(rootState.required),
        htmlFor: dom.getHiddenInputId(scope),
        onClick(event) {
          if (!interactive) return
          if (event.defaultPrevented) return
          const controlEl = dom.getControlEl(scope)
          controlEl?.focus({ preventScroll: true, focusVisible: false })
        },
      })
    },

    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(rootState.disabled),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-invalid": dataAttr(rootState.invalid),
      })
    },

    getControlProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.control.attrs(scope.id),
        dir: prop("dir"),
        tabIndex: rootState.disabled ? undefined : 0,
        role: "application",
        "aria-roledescription": "signature pad",
        "aria-label": translations.control,
        "aria-labelledby": prop("field")?.labelId,
        "aria-describedby": prop("field")?.ariaDescribedby,
        "aria-disabled": rootState.disabled,
        "aria-invalid": ariaAttr(rootState.invalid),
        "data-disabled": dataAttr(rootState.disabled),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-invalid": dataAttr(rootState.invalid),
        onPointerDown(event) {
          if (!isLeftClick(event)) return
          if (isModifierKey(event)) return
          if (!interactive) return

          const target = getEventTarget<HTMLElement>(event)
          if (target?.closest("[data-signature-pad-clear-trigger]")) return
          event.currentTarget.setPointerCapture(event.pointerId)

          const point = { x: event.clientX, y: event.clientY }

          const controlEl = dom.getControlEl(scope)
          if (!controlEl) return

          const { offset } = getRelativePoint(point, controlEl)
          send({
            type: "POINTER_DOWN",
            point: offset,
            clientPoint: point,
            pressure: event.pressure,
            pointerType: event.pointerType,
            pointerId: event.pointerId,
          })
        },
        onPointerUp(event) {
          if (!interactive) return
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
          }
        },
        style: {
          position: "relative",
          touchAction: "none",
          userSelect: "none",
          WebkitUserSelect: "none",
        },
      })
    },

    getSegmentProps() {
      return normalize.svg({
        ...parts.segment.attrs(scope.id),
        style: {
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          fill: prop("drawing").fill,
        },
      })
    },

    getSegmentPathProps(props) {
      return normalize.path({
        ...parts.segmentPath.attrs(scope.id),
        d: props.path,
      })
    },

    getGuideProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.guide.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(rootState.disabled),
      })
    },

    getClearTriggerProps() {
      const rootState = getRootState()
      return normalize.button({
        ...parts.clearTrigger.attrs(scope.id),
        dir: prop("dir"),
        type: "button",
        "aria-label": translations.clearTrigger,
        hidden: !context.get("paths").length || rootState.drawing,
        disabled: rootState.disabled,
        "data-readonly": dataAttr(rootState.readOnly),
        onClick() {
          if (!interactive) return
          send({ type: "CLEAR", src: "clear-trigger" })
        },
      })
    },

    getHiddenInputProps(props) {
      const rootState = getRootState()
      return normalize.input({
        ...parts.hiddenInput.attrs(scope.id),
        id: dom.getHiddenInputId(scope),
        type: "text",
        hidden: true,
        disabled: rootState.disabled,
        required: rootState.required,
        // `readOnly: true` would skip validation, so an empty required pad would still submit
        readOnly: rootState.readOnly,
        name: prop("name"),
        defaultValue: props.value,
      })
    },
  }
}
