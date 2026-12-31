import { createMachine, type Scope } from "@zag-js/core"
import { addGlobalEvent, AnimationFrame, getEventTarget, isFocusOutside } from "@zag-js/dom-query"
import { trackInteractOutside } from "@zag-js/dom-query/interact-outside"
import * as dom from "./editable.dom"
import type { EditableSchema, EditReason } from "./editable.types"

/** Parts without a `value` belong to this item */
export const SINGLE_ITEM = ""

export const machine = createMachine<EditableSchema>({
  props({ props }) {
    return {
      activationMode: "click",
      getValueText: () => "",
      ...props,
    }
  },

  initialState({ prop }) {
    const editingValue = prop("editingValue") ?? prop("defaultEditingValue")
    return editingValue != null ? "edit" : "preview"
  },

  exit: ["cancelFrames"],

  refs() {
    return {
      exitRequest: undefined,
      focusFrame: AnimationFrame.create(),
      syncFrame: AnimationFrame.create(),
      lastEditingValue: SINGLE_ITEM,
      originEl: null,
      isTabKey: false,
    }
  },

  context: ({ bindable, prop, getEvent }) => {
    return {
      editingValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultEditingValue") ?? null,
        value: prop("editingValue"),
        onChange(editingValue) {
          prop("onEditingValueChange")?.({ editingValue, reason: getReason(getEvent()) })
        },
      })),
      // the draft; only read while editing
      inputValue: bindable<string>(() => ({
        defaultValue: "",
      })),
    }
  },

  watch({ track, action, context, prop }) {
    track([() => context.get("inputValue")], () => {
      action(["syncInputValue"])
    })

    track([() => prop("editingValue")], () => {
      action(["toggleEditing"])
    })
  },

  on: {
    "INPUT.CHANGE": {
      actions: ["setInputValue", "reconcileInputValue"],
    },
  },

  states: {
    preview: {
      entry: ["blurInput"],
      on: {
        "CONTROLLED.EDIT": {
          target: "edit",
        },
        EDIT: [
          {
            guard: "isEditControlled",
            actions: ["setEditingValue"],
          },
          {
            target: "edit",
            actions: ["setEditingValue"],
          },
        ],
      },
    },

    edit: {
      entry: ["forgetExitRequest", "recordOrigin", "fillInput", "focusInput"],
      effects: ["trackInteractOutside", "trackInputKeys"],
      on: {
        // a controlled `editingValue` moved to another item; edit isn't re-entered
        "CONTROLLED.EDIT": {
          actions: ["forgetExitRequest", "fillInput", "focusInput"],
        },
        "CONTROLLED.PREVIEW": [
          {
            guard: "isCommitEvent",
            target: "preview",
            actions: ["restoreFocus", "invokeOnCommit"],
          },
          {
            target: "preview",
            actions: ["restoreFocus", "invokeOnCancel"],
          },
        ],
        CANCEL: [
          {
            guard: "isEditControlled",
            actions: ["clearEditingValue"],
          },
          {
            target: "preview",
            actions: ["restoreFocus", "invokeOnCancel", "clearEditingValue"],
          },
        ],
        COMMIT: [
          {
            guard: "isTextRejected",
            actions: ["refocusInput"],
          },
          {
            guard: "isEditControlled",
            actions: ["clearEditingValue"],
          },
          {
            target: "preview",
            actions: ["restoreFocus", "invokeOnCommit", "clearEditingValue"],
          },
        ],
      },
    },
  },

  implementations: {
    guards: {
      isEditControlled: ({ prop }) => prop("editingValue") !== undefined,
      isCommitEvent: ({ event }) => event.previousEvent?.type === "COMMIT",
      isTextRejected: ({ prop, context, refs, event }) => {
        const validate = prop("validate")
        if (!validate) return false
        const value = refs.get("lastEditingValue")
        const text = context.get("inputValue")
        // unchanged text is never refused
        if (text === textOf(prop, value)) return false
        return !validate({ value, text, reason: getReason(event) })
      },
    },

    effects: {
      trackInteractOutside({ send, scope, prop, refs }) {
        // an item's input may mount after editing starts
        return trackInteractOutside(() => dom.getInputEl(scope), {
          defer: true,
          onInteractOutside(details) {
            prop("onInteractOutside")?.(details)
            if (details.defaultPrevented) return
            const tabKey = details.type === "focus" && refs.get("isTabKey")
            send({
              type: "COMMIT",
              src: tabKey ? "tab-key" : "interact-outside",
              focusable: details.focusable,
            })
          },
        })
      },

      // window capture runs before a surrounding dialog's Escape listener on the document
      trackInputKeys({ send, scope, refs }) {
        return addGlobalEvent<KeyboardEvent>(
          scope.getWin(),
          "keydown",
          (event) => {
            if (getEventTarget(event) !== dom.getInputEl(scope)) return
            // lets the focus that Tab moves report `tab-key`
            refs.set("isTabKey", event.key === "Tab")
            if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return
            event.preventDefault()
            send({ type: "CANCEL", src: "escape-key" })
          },
          { capture: true },
        )
      },
    },

    actions: {
      setEditingValue({ context, event }) {
        context.set("editingValue", event.value ?? SINGLE_ITEM)
      },
      forgetExitRequest({ refs }) {
        refs.set("exitRequest", undefined)
      },
      clearEditingValue({ context, event, refs }) {
        refs.set("exitRequest", event)
        context.set("editingValue", null)
      },
      recordOrigin({ scope, refs }) {
        refs.set("originEl", scope.getActiveElement())
        refs.set("isTabKey", false)
      },
      // the item's text fills the input, unless the edit started with other text
      fillInput({ context, prop, refs, event }) {
        const value = context.get("editingValue") ?? SINGLE_ITEM
        refs.set("lastEditingValue", value)
        const text = event.text ?? event.previousEvent?.text
        context.set("inputValue", text ?? textOf(prop, value))
      },
      setInputValue({ context, event }) {
        if (event.composing) return
        context.set("inputValue", event.text)
      },
      syncInputValue({ context, scope }) {
        dom.syncInputValue(scope, context.get("inputValue"))
      },
      reconcileInputValue({ context, scope, refs, event }) {
        if (event.composing) return
        refs.get("syncFrame").request(() => dom.syncInputValue(scope, context.get("inputValue"), event.selection))
      },
      focusInput({ scope, refs, event }) {
        const typed = (event.text ?? event.previousEvent?.text) != null
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getInputEl(scope), dom.getPreviewEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const inputEl = dom.getInputEl(scope)
          if (!inputEl) return
          if (typed) {
            // typed text keeps the caret after it
            inputEl.focus({ preventScroll: true })
            inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length)
          } else {
            inputEl.select()
          }
        })
      },
      refocusInput({ event, scope }) {
        // focus that moved on keeps its place; the input stays open as typed
        if (event.src === "interact-outside" || event.src === "tab-key") return
        dom.getInputEl(scope)?.focus({ preventScroll: true })
      },
      blurInput({ scope }) {
        dom.getInputEl(scope)?.blur()
      },
      restoreFocus({ event, scope, prop, refs }) {
        if (event.focusable) return
        const value = refs.get("lastEditingValue")
        const originEl = refs.get("originEl")
        refs.set("originEl", null)
        // with "manual", the preview isn't focusable
        const previewTakesFocus = prop("activationMode") !== "manual"
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getInputEl(scope), dom.getPreviewEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const finalEl =
            prop("finalFocusEl")?.() ??
            (isFocusTarget(originEl, scope) ? originEl : null) ??
            (previewTakesFocus ? dom.getPreviewEl(scope, value) : null)
          finalEl?.focus({ preventScroll: true })
        })
      },
      cancelFrames({ refs }) {
        refs.get("focusFrame").cancel()
        refs.get("syncFrame").cancel()
      },
      invokeOnCommit({ prop, context, refs, event }) {
        const value = refs.get("lastEditingValue")
        const text = context.get("inputValue")
        if (text === textOf(prop, value)) return
        prop("onCommit")?.({ value, text, reason: getReason(event) })
      },
      invokeOnCancel({ prop, refs, event }) {
        prop("onCancel")?.({ value: refs.get("lastEditingValue"), reason: getReason(event) })
      },
      toggleEditing({ prop, send, event, refs }) {
        const isEditing = prop("editingValue") != null
        send({
          type: isEditing ? "CONTROLLED.EDIT" : "CONTROLLED.PREVIEW",
          // The user can type more before the owner ends the edit
          previousEvent: isEditing ? event : (refs.get("exitRequest") ?? event),
        })
      },
    },
  },
})

/** Controlled changes carry the user's event as `previousEvent` */
function getReason(event: EditableSchema["event"]) {
  return (event.previousEvent ?? event).src as EditReason | undefined
}

function textOf(prop: (key: "getValueText") => (value: string) => string, value: string) {
  return prop("getValueText")(value) ?? ""
}

/** The element that started an edit, if focus can still go back to it */
function isFocusTarget(el: HTMLElement | null, scope: Scope): el is HTMLElement {
  if (!el || !el.isConnected) return false
  return el !== scope.getDoc().body && el !== dom.getInputEl(scope)
}
