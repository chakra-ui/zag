import type { Service } from "@zag-js/core"
import { ariaAttr, dataAttr, isAndroid, isApple, isComposingEvent } from "@zag-js/dom-query"
import { recordCursor } from "@zag-js/dom-query/caret"
import type { EventKeyMap, NormalizeProps, PropTypes, Required } from "@zag-js/types"
import { mergeWithDefault } from "@zag-js/utils/object"
import { parts } from "./editable.anatomy"
import * as dom from "./editable.dom"
import type { EditableApi, EditableSchema, IntlTranslations, RootState } from "./editable.types"

const defaultTranslations: Required<IntlTranslations> = {
  input: "editable input",
  edit: "edit",
  submit: "submit",
  cancel: "cancel",
}

export function connect<T extends PropTypes>(
  service: Service<EditableSchema>,
  normalize: NormalizeProps<T>,
): EditableApi<T> {
  const { state, context, send, prop, scope, computed } = service
  const disabled = !!prop("disabled")
  const interactive = computed("isInteractive")
  const readOnly = !!prop("readOnly")
  const required = !!prop("required")
  const invalid = !!prop("invalid")
  const autoResize = !!prop("autoResize")
  const translations = mergeWithDefault(defaultTranslations, prop("translations"))

  const editing = state.matches("edit")

  const placeholderProp = prop("placeholder")
  const placeholder =
    typeof placeholderProp === "string" ? { edit: placeholderProp, preview: placeholderProp } : placeholderProp

  const value = context.get("value")
  const empty = value.trim() === ""

  const valueText = empty ? (placeholder?.preview ?? "") : value

  // click/dblclick previews are buttons: named by their value and opened with Enter or Space
  const activationMode = prop("activationMode")
  const previewIsButton = activationMode === "click" || activationMode === "dblclick"

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return { editing, disabled, readOnly, invalid, required, empty, autoResize }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    editing,
    empty,
    value,
    valueText,
    setValue(value) {
      send({ type: "VALUE.SET", value, src: "script" })
    },
    clearValue() {
      send({ type: "VALUE.SET", value: "", src: "script" })
    },
    edit() {
      if (!interactive) return
      send({ type: "EDIT", src: "script" })
    },
    cancel() {
      if (!interactive) return
      send({ type: "CANCEL", src: "script" })
    },
    submit() {
      if (!interactive) return
      send({ type: "SUBMIT", src: "script" })
    },

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        "data-focus": dataAttr(rootState.editing),
        "data-disabled": dataAttr(rootState.disabled),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-invalid": dataAttr(rootState.invalid),
      })
    },

    getAreaProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.area.attrs(scope.id),
        dir: prop("dir"),
        style: autoResize ? { display: "inline-grid" } : undefined,
        "data-focus": dataAttr(rootState.editing),
        "data-disabled": dataAttr(rootState.disabled),
        "data-placeholder-shown": dataAttr(rootState.empty),
      })
    },

    getLabelProps() {
      const rootState = getRootState()
      return normalize.label({
        ...parts.label.attrs(scope.id),
        id: dom.getLabelId(scope),
        dir: prop("dir"),
        htmlFor: dom.getInputId(scope),
        "data-focus": dataAttr(rootState.editing),
        "data-invalid": dataAttr(rootState.invalid),
        "data-required": dataAttr(rootState.required),
        onClick() {
          if (editing) return
          const previewEl = dom.getPreviewEl(scope)
          previewEl?.focus({ preventScroll: true })
        },
      })
    },

    getInputProps() {
      const rootState = getRootState()
      return normalize.input({
        ...parts.input.attrs(scope.id),
        dir: prop("dir"),
        "aria-label": translations?.input,
        "aria-labelledby": dom.getLabelId(scope),
        name: prop("name"),
        form: prop("form"),
        id: dom.getInputId(scope),
        hidden: autoResize ? undefined : !rootState.editing,
        placeholder: placeholder?.edit,
        maxLength: prop("maxLength"),
        required: prop("required"),
        disabled: rootState.disabled,
        "data-disabled": dataAttr(rootState.disabled),
        readOnly: rootState.readOnly,
        "data-readonly": dataAttr(rootState.readOnly),
        "aria-invalid": ariaAttr(rootState.invalid),
        "data-invalid": dataAttr(rootState.invalid),
        "data-autoresize": dataAttr(rootState.autoResize),
        defaultValue: value,
        size: autoResize ? 1 : undefined,
        onChange(event) {
          send({
            type: "VALUE.SET",
            src: "input-change",
            value: event.currentTarget.value,
            selection: recordCursor(event.currentTarget),
            // Some Android keyboards report every edit as composing
            composing: isComposingEvent(event) && !isAndroid(),
          })
        },
        onCompositionEnd(event) {
          if (isAndroid()) return
          send({
            type: "VALUE.SET",
            src: "input-change",
            value: event.currentTarget.value,
            selection: recordCursor(event.currentTarget),
          })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (isComposingEvent(event)) return

          const keyMap: EventKeyMap = {
            Escape() {
              send({ type: "CANCEL", src: "escape-key" })
              event.preventDefault()
            },
            Enter(event) {
              if (!computed("submitOnEnter")) return
              const { localName } = event.currentTarget

              // when used as a textarea, we want to allow the user to enter a newline
              if (localName === "textarea") {
                const submitMod = isApple() ? event.metaKey : event.ctrlKey
                if (!submitMod) return
                send({ type: "SUBMIT", src: "enter-key" })
                return
              }

              // when used as an input, we want to submit the form
              if (localName === "input" && !event.shiftKey && !event.metaKey) {
                send({ type: "SUBMIT", src: "enter-key" })
                event.preventDefault()
              }
            },
          }

          const exec = keyMap[event.key]

          if (exec) {
            exec(event)
          }
        },
        style: autoResize
          ? {
              gridArea: "1 / 1 / auto / auto",
              visibility: !rootState.editing ? "hidden" : undefined,
            }
          : undefined,
      })
    },

    getPreviewProps() {
      const rootState = getRootState()
      return normalize.element({
        id: dom.getPreviewId(scope),
        ...parts.preview.attrs(scope.id),
        dir: prop("dir"),
        "data-placeholder-shown": dataAttr(rootState.empty),
        "aria-readonly": ariaAttr(rootState.readOnly),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-disabled": dataAttr(rootState.disabled),
        "aria-disabled": ariaAttr(rootState.disabled),
        "aria-invalid": ariaAttr(rootState.invalid),
        "data-invalid": dataAttr(rootState.invalid),
        role: previewIsButton ? "button" : undefined,
        "aria-label": previewIsButton ? undefined : translations?.edit,
        "data-autoresize": dataAttr(rootState.autoResize),
        children: valueText,
        hidden: autoResize ? undefined : rootState.editing,
        tabIndex: interactive ? 0 : undefined,
        onClick() {
          if (!interactive) return
          if (prop("activationMode") !== "click") return
          send({ type: "EDIT", src: "preview-click" })
        },
        onFocus() {
          if (!interactive) return
          if (prop("activationMode") !== "focus") return
          send({ type: "EDIT", src: "preview-focus" })
        },
        onDoubleClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          if (prop("activationMode") !== "dblclick") return
          send({ type: "EDIT", src: "preview-dblclick" })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (!interactive || !previewIsButton) return
          if (isComposingEvent(event)) return
          if (event.key !== "Enter" && event.key !== " ") return
          event.preventDefault()
          send({ type: "EDIT", src: "preview-keydown" })
        },
        style: autoResize
          ? {
              whiteSpace: "pre",
              gridArea: "1 / 1 / auto / auto",
              visibility: rootState.editing ? "hidden" : undefined,
              // in event the preview overflow's the parent element
              overflow: "hidden",
              textOverflow: "ellipsis",
            }
          : undefined,
      })
    },

    getEditTriggerProps() {
      return normalize.button({
        ...parts.editTrigger.attrs(scope.id),
        id: dom.getEditTriggerId(scope),
        dir: prop("dir"),
        "aria-label": translations?.edit,
        hidden: editing,
        type: "button",
        disabled: disabled,
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          send({ type: "EDIT", src: "edit-trigger" })
        },
      })
    },

    getControlProps() {
      return normalize.element({
        ...parts.control.attrs(scope.id),
        dir: prop("dir"),
      })
    },

    getSubmitTriggerProps() {
      return normalize.button({
        ...parts.submitTrigger.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getSubmitTriggerId(scope),
        "aria-label": translations?.submit,
        hidden: !editing,
        disabled: disabled,
        type: "button",
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          send({ type: "SUBMIT", src: "submit-trigger" })
        },
      })
    },

    getCancelTriggerProps() {
      return normalize.button({
        ...parts.cancelTrigger.attrs(scope.id),
        dir: prop("dir"),
        "aria-label": translations?.cancel,
        id: dom.getCancelTriggerId(scope),
        hidden: !editing,
        type: "button",
        disabled: disabled,
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          send({ type: "CANCEL", src: "cancel-trigger" })
        },
      })
    },
  }
}
