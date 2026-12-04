import type { Service } from "@zag-js/core"
import { ariaAttr, dataAttr, getEventKey, getNativeEvent, isComposingEvent, isLeftClick } from "@zag-js/dom-query"
import type { EventKeyMap, NormalizeProps, PropTypes } from "@zag-js/types"
import { mergeWithDefault } from "@zag-js/utils/object"
import { parts } from "./tags-input.anatomy"
import * as dom from "./tags-input.dom"
import type { ItemProps, ItemState, RootState, TagsInputApi, TagsInputSchema } from "./tags-input.types"
import { defaultTranslations } from "./tags-input.translations"
import { trimTrailingDelimiter } from "./tags-input.utils"

export function connect<T extends PropTypes>(
  service: Service<TagsInputSchema>,
  normalize: NormalizeProps<T>,
): TagsInputApi<T> {
  const { state, send, computed, prop, scope, context } = service

  const interactive = computed("isInteractive")
  const disabled = computed("isDisabled")
  const readOnly = !!prop("readOnly")
  const required = !!prop("required")
  const invalid = prop("invalid") || computed("isOverflowing")

  const translations = mergeWithDefault(defaultTranslations, prop("translations"))

  const focused = state.hasTag("focused")
  const editingTag = state.matches("editing:tag")
  const empty = computed("count") === 0

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getItemState(options: ItemProps): ItemState {
    const id = dom.getItemId(scope, options)
    const editedTagId = context.get("editedTagId")
    const highlightedTagId = context.get("highlightedTagId")
    return {
      id,
      editing: editingTag && editedTagId === id,
      highlighted: id === highlightedTagId,
      disabled: Boolean(options.disabled || disabled),
    }
  }

  function getRootState(): RootState {
    return { invalid: !!invalid, readOnly, disabled, focused, empty }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    empty: empty,
    inputValue: context.get("inputValue"),
    value: context.get("value"),
    valueAsString: computed("valueAsString"),
    count: computed("count"),
    atMax: computed("isAtMax"),
    highlightedValue: computed("highlightedValue"),
    setValue(value) {
      send({ type: "SET_VALUE", value, src: "script" })
    },
    clearValue(id) {
      if (id) {
        send({ type: "CLEAR_TAG", id, src: "script" })
      } else {
        send({ type: "CLEAR_VALUE", src: "script" })
      }
    },
    addValue(value) {
      send({ type: "ADD_TAG", value, src: "script" })
    },
    setValueAtIndex(index, value) {
      send({ type: "SET_VALUE_AT_INDEX", index, value, src: "script" })
    },
    setInputValue(value) {
      send({ type: "SET_INPUT_VALUE", value, src: "script" })
    },
    clearInputValue() {
      send({ type: "SET_INPUT_VALUE", value: "", src: "script" })
    },
    focus() {
      dom.getInputEl(scope)?.focus()
    },
    getItemState,

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        dir: prop("dir"),
        ...parts.root.attrs(scope.id),
        "data-invalid": dataAttr(rootState.invalid),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-disabled": dataAttr(rootState.disabled),
        "data-focus": dataAttr(rootState.focused),
        "data-empty": dataAttr(rootState.empty),
        onPointerDown() {
          if (!interactive) return
          send({ type: "POINTER_DOWN" })
        },
      })
    },

    getLabelProps() {
      return normalize.label({
        ...parts.label.attrs(scope.id),
        "data-disabled": dataAttr(disabled),
        "data-invalid": dataAttr(invalid),
        "data-readonly": dataAttr(readOnly),
        "data-required": dataAttr(required),
        dir: prop("dir"),
        htmlFor: dom.getInputId(scope),
      })
    },

    getControlProps() {
      return normalize.element({
        ...parts.control.attrs(scope.id),
        dir: prop("dir"),
        tabIndex: readOnly ? 0 : undefined,
        "data-disabled": dataAttr(disabled),
        "data-readonly": dataAttr(readOnly),
        "data-invalid": dataAttr(invalid),
        "data-focus": dataAttr(focused),
      })
    },

    getInputProps() {
      return normalize.input({
        ...parts.input.attrs(scope.id),
        dir: prop("dir"),
        "aria-labelledby": prop("field")?.labelId,
        "aria-describedby": prop("field")?.ariaDescribedby,
        "data-invalid": dataAttr(invalid),
        "aria-invalid": ariaAttr(invalid),
        "data-readonly": dataAttr(readOnly),
        "data-empty": dataAttr(empty),
        maxLength: prop("maxLength"),
        id: dom.getInputId(scope),
        defaultValue: context.get("inputValue"),
        autoComplete: "off",
        autoCorrect: "off",
        autoCapitalize: "none",
        enterKeyHint: "done",
        disabled: disabled || readOnly,
        placeholder: empty ? prop("placeholder") : undefined,
        onInput(event) {
          const evt = getNativeEvent(event)
          const value = event.currentTarget.value

          if (evt.inputType === "insertFromPaste") {
            send({ type: "PASTE", value, src: "paste" })
            return
          }

          const valueBeforeDelimiter = trimTrailingDelimiter(value, prop("delimiter"))
          if (valueBeforeDelimiter != null) {
            send({ type: "TYPE", value: valueBeforeDelimiter, key: evt.inputType, src: "input-change" })
            send({ type: "DELIMITER_KEY", src: "delimiter" })
            return
          }

          send({ type: "TYPE", value, key: evt.inputType, src: "input-change" })
        },
        onFocus() {
          queueMicrotask(() => {
            send({ type: "FOCUS" })
          })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (isComposingEvent(event)) return

          // handle composition when used as combobox
          const target = event.currentTarget as HTMLElement
          const isCombobox = target.getAttribute("role") === "combobox"
          const isExpanded = target.ariaExpanded === "true"

          const keyMap: EventKeyMap = {
            ArrowDown() {
              send({ type: "ARROW_DOWN" })
            },
            ArrowLeft() {
              if (isCombobox && isExpanded) return
              send({ type: "ARROW_LEFT" })
            },
            ArrowRight(event) {
              if (context.get("highlightedTagId")) {
                event.preventDefault()
              }
              if (isCombobox && isExpanded) return
              send({ type: "ARROW_RIGHT" })
            },
            Escape(event) {
              event.preventDefault()
              send({ type: "ESCAPE" })
            },
            Backspace() {
              send({ type: "BACKSPACE", src: "backspace-key" })
            },
            Delete() {
              send({ type: "DELETE", src: "delete-key" })
            },
            Enter(event) {
              const hasHighlightedItem = target.getAttribute("aria-activedescendant")
              if (isCombobox && isExpanded && hasHighlightedItem) return
              send({ type: "ENTER", src: "enter-key" })
              event.preventDefault()
            },
          }

          const key = getEventKey(event, { dir: prop("dir") })
          const exec = keyMap[key]

          if (exec) {
            exec(event)
            return
          }
        },
      })
    },

    getHiddenInputProps(props = {}) {
      if (props.value !== undefined) {
        return normalize.input({
          type: "hidden",
          name: prop("name"),
          form: prop("form"),
          disabled,
          value: props.value,
        })
      }

      return normalize.input({
        type: "text",
        hidden: true,
        form: prop("form"),
        disabled,
        readOnly,
        required: prop("required"),
        id: dom.getHiddenInputId(scope),
        defaultValue: computed("valueAsString"),
      })
    },

    getItemProps(props) {
      return normalize.element({
        ...parts.item.attrs(scope.id),
        dir: prop("dir"),
        "data-value": props.value,
        "data-disabled": dataAttr(disabled),
      })
    },

    getItemPreviewProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemPreview.attrs(scope.id),
        id: itemState.id,
        dir: prop("dir"),
        hidden: itemState.editing,
        "data-value": props.value,
        "data-disabled": dataAttr(disabled),
        "data-highlighted": dataAttr(itemState.highlighted),
        onPointerDown(event) {
          if (!interactive || itemState.disabled) return
          if (!isLeftClick(event)) return
          event.preventDefault()
          send({ type: "POINTER_DOWN_TAG", id: itemState.id })
        },
        onDoubleClick() {
          if (!interactive || itemState.disabled) return
          send({ type: "DOUBLE_CLICK_TAG", id: itemState.id })
        },
      })
    },

    getItemTextProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemText.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(disabled),
        "data-highlighted": dataAttr(itemState.highlighted),
      })
    },

    getItemInputProps(props) {
      const itemState = getItemState(props)
      return normalize.input({
        ...parts.itemInput.attrs(scope.id),
        dir: prop("dir"),
        "aria-label": translations.tagEdited(props.value),
        disabled: disabled,
        id: dom.getItemInputId(scope, props),
        tabIndex: -1,
        hidden: !itemState.editing,
        maxLength: prop("maxLength"),
        defaultValue: itemState.editing ? context.get("editedTagValue") : "",
        onInput(event) {
          send({ type: "TAG_INPUT_TYPE", value: event.currentTarget.value })
        },
        onBlur(event) {
          queueMicrotask(() => {
            send({ type: "TAG_INPUT_BLUR", target: event.relatedTarget, id: itemState.id })
          })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (isComposingEvent(event)) return

          const keyMap: EventKeyMap = {
            Enter() {
              send({ type: "TAG_INPUT_ENTER", src: "edit-commit" })
            },
            Escape() {
              send({ type: "TAG_INPUT_ESCAPE" })
            },
          }

          const exec = keyMap[event.key]

          if (exec) {
            event.preventDefault()
            exec(event)
          }
        },
      })
    },

    getItemRemoveTriggerProps(props) {
      const itemState = getItemState(props)
      return normalize.button({
        ...parts.itemRemoveTrigger.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(itemState.disabled),
        "aria-disabled": itemState.disabled,
        "data-highlighted": dataAttr(itemState.highlighted),
        type: "button",
        disabled: itemState.disabled,
        "aria-label": translations.removeTagTriggerLabel(props.value),
        tabIndex: -1,
        onPointerDown(event) {
          if (!isLeftClick(event)) return
          if (!interactive) {
            event.preventDefault()
          }
        },
        onPointerMove(event) {
          if (!interactive) return
          dom.setHoverIntent(event.currentTarget)
        },
        onPointerLeave(event) {
          if (!interactive) return
          dom.clearHoverIntent(event.currentTarget)
        },
        onClick(event) {
          if (event.defaultPrevented) return
          if (!interactive) return
          send({ type: "CLICK_REMOVE_TAG", id: itemState.id, src: "remove-trigger" })
        },
      })
    },

    getClearTriggerProps() {
      return normalize.button({
        ...parts.clearTrigger.attrs(scope.id),
        dir: prop("dir"),
        type: "button",
        "data-readonly": dataAttr(readOnly),
        disabled: disabled,
        "aria-label": translations.clearTriggerLabel,
        hidden: empty,
        onClick() {
          if (!interactive) return
          send({ type: "CLEAR_VALUE", src: "clear-trigger" })
        },
      })
    },
  }
}
