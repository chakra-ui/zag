import type { Service } from "@zag-js/core"
import { dataAttr, isAndroid, isApple, isComposingEvent } from "@zag-js/dom-query"
import { recordCursor } from "@zag-js/dom-query/caret"
import type { EventKeyMap, NormalizeProps, PropTypes } from "@zag-js/types"
import { parts } from "./editable.anatomy"
import * as dom from "./editable.dom"
import { SINGLE_ITEM } from "./editable.machine"
import type { EditableApi, EditableSchema } from "./editable.types"

export function connect<T extends PropTypes>(
  service: Service<EditableSchema>,
  normalize: NormalizeProps<T>,
): EditableApi<T> {
  const { state, context, send, prop, scope } = service
  const disabled = !!prop("disabled")

  const editing = state.matches("edit")
  const editingValue = context.get("editingValue")
  const inputValue = context.get("inputValue")

  // the preview is a button named by its text, unless only a button or code starts editing
  const previewIsButton = prop("activationMode") !== "manual"

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function isEditing(value: string) {
    return editing && editingValue === value
  }

  function isEditable(value: string) {
    return !disabled && prop("canEdit")?.(value) !== false
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    editing,
    editingValue,
    inputValue,
    setInputValue(text) {
      if (!editing) return
      send({ type: "INPUT.CHANGE", text, src: "script" })
    },
    edit(options = {}) {
      if (!isEditable(options.value ?? SINGLE_ITEM)) return false
      send({ type: "EDIT", src: "script", value: options.value, text: options.text })
      return true
    },
    cancel() {
      if (disabled) return
      send({ type: "CANCEL", src: "script" })
    },
    commit() {
      if (disabled) return
      send({ type: "COMMIT", src: "script" })
    },

    isEditing,
    isEditable,

    getInputProps() {
      return normalize.input({
        ...parts.input.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getInputId(scope),
        hidden: !editing,
        disabled,
        "data-disabled": dataAttr(disabled),
        defaultValue: inputValue,
        onChange(event) {
          send({
            type: "INPUT.CHANGE",
            src: "input-change",
            text: event.currentTarget.value,
            selection: recordCursor(event.currentTarget),
            // Some Android keyboards report every edit as composing
            composing: isComposingEvent(event) && !isAndroid(),
          })
        },
        onCompositionEnd(event) {
          if (isAndroid()) return
          send({
            type: "INPUT.CHANGE",
            src: "input-change",
            text: event.currentTarget.value,
            selection: recordCursor(event.currentTarget),
          })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (isComposingEvent(event)) return

          // Escape is handled by the machine, ahead of any surrounding popup
          const keyMap: EventKeyMap = {
            Enter(event) {
              const { localName } = event.currentTarget

              // a textarea keeps Enter for new lines
              if (localName === "textarea") {
                const submitMod = isApple() ? event.metaKey : event.ctrlKey
                if (!submitMod) return
                send({ type: "COMMIT", src: "enter-key" })
                return
              }

              if (localName === "input" && !event.shiftKey && !event.metaKey) {
                send({ type: "COMMIT", src: "enter-key" })
                event.preventDefault()
              }
            },
          }

          const exec = keyMap[event.key]

          if (exec) {
            exec(event)
          }
        },
      })
    },

    getPreviewProps(props = {}) {
      const value = props.value ?? SINGLE_ITEM
      const editable = isEditable(value)
      // an item that can't be edited is plain text
      const isButton = previewIsButton && editable
      return normalize.element({
        id: props.value == null ? dom.getPreviewId(scope) : undefined,
        ...parts.preview.attrs(scope.id),
        dir: prop("dir"),
        "data-value": props.value,
        "data-readonly": dataAttr(!disabled && !editable),
        "data-disabled": dataAttr(disabled),
        role: isButton ? "button" : undefined,
        hidden: isEditing(value),
        tabIndex: isButton ? 0 : undefined,
        onClick() {
          if (!editable) return
          if (prop("activationMode") !== "click") return
          send({ type: "EDIT", src: "preview-click", value })
        },
        onDoubleClick(event) {
          if (event.defaultPrevented) return
          if (!editable) return
          if (prop("activationMode") !== "dblclick") return
          send({ type: "EDIT", src: "preview-dblclick", value })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (!isButton) return
          if (isComposingEvent(event)) return
          if (event.key !== "Enter" && event.key !== " " && event.key !== "F2") return
          event.preventDefault()
          send({ type: "EDIT", src: "preview-keydown", value })
        },
      })
    },
  }
}
