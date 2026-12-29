import { createListNavigation } from "@zag-js/collection"
import { setup, type Params } from "@zag-js/core"
import { addDomEvent, AnimationFrame, isActiveElement, isFocusOutside, raf } from "@zag-js/dom-query"
import { replaceInputText, restoreCursor, setCaret, trackCaret } from "@zag-js/dom-query/caret"
import { trackDismissableElement, type LayerSnapshot } from "@zag-js/dom-query/dismissable"
import { trackFormControl } from "@zag-js/dom-query/form"
import { scrollToNearest } from "@zag-js/dom-query/scroll"
import { getPlacement } from "@zag-js/popper"
import { fillTokenGaps, getActiveToken, getPreviousToken, tokenizeWords } from "@zag-js/utils/query"
import { collection, isSelectable } from "./query-input.collection"
import * as dom from "./query-input.dom"
import { replaceActiveToken, restoreCaret, syncScroll } from "./query-input.utils"
import type {
  ApplySuggestionDetails,
  CollectionItem,
  HighlightChangeReason,
  Placement,
  QueryInputSchema,
  ValueChangeReason,
} from "./query-input.types"

const { and, not, createMachine } = setup<QueryInputSchema>()

const SPACE_RE = /\s/

export const machine = createMachine({
  props({ props }) {
    return {
      loopFocus: true,
      defaultValue: "",
      collection: collection.empty(),
      tokenize: tokenizeWords,
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
      positioning: {
        placement: "bottom-start",
        sameWidth: true,
        ...props.positioning,
      },
    }
  },

  initialState({ prop }) {
    const open = prop("inline") || prop("open") || prop("defaultOpen")
    return open ? "open.idle" : "closed.idle"
  },

  refs() {
    return {
      controller: null,
      requestedValue: null,
      highlightNext: null,
      highlightReason: undefined,
      valueReason: undefined,
      editReason: undefined,
      caretFrame: AnimationFrame.create(),
      editFrame: AnimationFrame.create(),
      syncFrame: AnimationFrame.create(),
      resetFrame: AnimationFrame.create(),
    }
  },

  exit: ["abortRequest", "cancelFrames"],

  effects: ["trackScrollSync", "trackFormControlState"],

  context({ prop, bindable, getRefs }) {
    return {
      value: bindable<string>(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value) {
          const reason = getRefs().get("valueReason")
          const tokens = fillTokenGaps(value, prop("tokenize")(value))
          prop("onValueChange")?.({ value, tokens, reason })
        },
      })),
      caret: bindable<number>(() => ({
        defaultValue: (prop("value") ?? prop("defaultValue")).length,
      })),
      highlightedValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultHighlightedValue") ?? null,
        value: prop("highlightedValue"),
        onChange(value) {
          prop("onHighlightChange")?.({
            highlightedValue: value,
            highlightedItem: prop("collection").find(value),
            reason: getRefs().get("highlightReason"),
          })
        },
      })),
      currentPlacement: bindable<Placement | undefined>(() => ({
        defaultValue: undefined,
      })),
      layer: bindable<LayerSnapshot | null>(() => ({
        defaultValue: null,
      })),
      fieldsetDisabled: bindable<boolean>(() => ({
        defaultValue: false,
      })),
    }
  },

  computed: {
    tokens: ({ context, prop }) => {
      const value = context.get("value")
      return fillTokenGaps(value, prop("tokenize")(value))
    },
    activeToken: ({ context, computed }) => getActiveToken(computed("tokens"), context.get("caret")),
    previousToken: ({ context, computed }) =>
      getPreviousToken(computed("tokens"), context.get("caret"), computed("activeToken")),
    interactive: ({ prop, context }) => !(prop("disabled") || prop("readOnly") || context.get("fieldsetDisabled")),
  },

  watch({ context, prop, track, action, send }) {
    track([() => context.get("value")], () => {
      action(["syncInputElement", "refreshSuggestions"])
    })
    track([() => context.get("highlightedValue")], () => {
      action(["scrollToHighlightedItem"])
    })
    track([() => prop("collection").toString(), () => prop("loading"), () => prop("showEmpty")], () => {
      send({ type: "COLLECTION.CHANGE" })
    })
    track([() => prop("open")], () => {
      action(["syncOpenProp"])
    })
  },

  on: {
    "VALUE.SET": {
      actions: ["setValue", "requestSuggestionsIfActive", "refreshIfRefused"],
    },
    "VALUE.RESET": {
      actions: ["setValue", "syncInputAfterReset", "requestSuggestionsIfActive", "refreshIfRefused"],
    },
    "VALUE.APPLY": {
      actions: ["applyValue", "requestSuggestionsIfActive", "refreshIfRefused"],
    },
    "SUGGESTIONS.REFRESH": {
      actions: ["refreshSuggestions"],
    },
    "VALUE.CLEAR": {
      actions: ["clearValue"],
    },
    "SUGGESTIONS.REQUEST": {
      actions: ["requestSuggestionsIfActive"],
    },
    "HIGHLIGHTED_VALUE.SET": {
      actions: ["setHighlightedValue"],
    },
    SUBMIT: {
      actions: ["invokeOnSubmit"],
    },
    FOCUS: {
      actions: ["focusInput"],
    },
  },

  states: {
    closed: {
      initial: "idle",
      states: {
        idle: {
          on: {
            "INPUT.FOCUS": [
              {
                guard: not("isInteractive"),
                target: "closed.focused",
                actions: ["setCaretFromEvent"],
              },
              {
                guard: and("hasSuggestions", "isOpenControlled"),
                target: "closed.focused",
                actions: ["setCaretFromEvent", "requestSuggestions", "invokeOnOpen"],
              },
              {
                // Suggestions that are already there, like a static list, show on focus
                guard: "hasSuggestions",
                target: "open.focused",
                actions: ["setCaretFromEvent", "requestSuggestions", "invokeOnOpen"],
              },
              {
                target: "closed.focused",
                actions: ["setCaretFromEvent", "requestSuggestions"],
              },
            ],
            "OPEN.SET": [
              {
                guard: and("isInteractive", "isOpenEvent", "isOpenControlled"),
                actions: ["invokeOnOpen"],
              },
              {
                guard: and("isInteractive", "isOpenEvent"),
                target: "open.idle",
                actions: ["invokeOnOpen"],
              },
            ],
            "CONTROLLED.OPEN": {
              target: "open.idle",
            },
            "CLEAR_TRIGGER.CLICK": {
              actions: ["clearValue", "focusInput"],
            },
          },
        },

        // Opens as soon as there's something to show
        focused: {
          tags: ["focused"],
          effects: ["trackCaret"],
          on: {
            "INPUT.BLUR": {
              target: "closed.idle",
              actions: ["abortRequest", "clearHighlightedValue"],
            },
            "INPUT.CHANGE": {
              actions: ["cancelPendingEdit", "setValueFromInput", "syncInputValue", "requestSuggestions"],
            },
            "CARET.CHANGE": {
              guard: "caretMoved",
              actions: ["setCaretFromEvent", "requestSuggestions"],
            },
            "COLLECTION.CHANGE": [
              {
                guard: and("isInteractive", "hasSuggestions", "isOpenControlled"),
                actions: ["invokeOnOpen"],
              },
              {
                guard: and("isInteractive", "hasSuggestions"),
                target: "open.focused",
                actions: ["invokeOnOpen"],
              },
            ],
            "INPUT.ARROW_DOWN": [
              {
                guard: and("isInteractive", "hasSuggestions", "isOpenControlled"),
                actions: ["invokeOnOpen"],
              },
              {
                guard: and("isInteractive", "hasSuggestions"),
                target: "open.focused",
                actions: ["highlightFirstItem", "invokeOnOpen"],
              },
              {
                actions: ["requestSuggestions"],
              },
            ],
            "INPUT.ARROW_UP": [
              {
                guard: and("isInteractive", "hasSuggestions", "isOpenControlled"),
                actions: ["invokeOnOpen"],
              },
              {
                guard: and("isInteractive", "hasSuggestions"),
                target: "open.focused",
                actions: ["highlightLastItem", "invokeOnOpen"],
              },
              {
                actions: ["requestSuggestions"],
              },
            ],
            "OPEN.SET": [
              {
                guard: and("isInteractive", "isOpenEvent", "hasSuggestions", "isOpenControlled"),
                actions: ["invokeOnOpen"],
              },
              {
                guard: and("isInteractive", "isOpenEvent", "hasSuggestions"),
                target: "open.focused",
                actions: ["invokeOnOpen"],
              },
            ],
            "CONTROLLED.OPEN": {
              target: "open.focused",
            },
            "INPUT.ENTER": {
              actions: ["invokeOnSubmit"],
            },
            "CLEAR_TRIGGER.CLICK": {
              actions: ["clearValue", "focusInput"],
            },
          },
        },

        // Closed by Escape, Enter or `setOpen(false)`: new suggestions wait until the user types or presses an arrow key
        dismissed: {
          tags: ["focused"],
          effects: ["trackCaret"],
          on: {
            "INPUT.BLUR": {
              target: "closed.idle",
              actions: ["abortRequest", "clearHighlightedValue"],
            },
            "INPUT.CHANGE": [
              {
                guard: and("isInteractive", "hasSuggestions", "isOpenControlled"),
                target: "closed.focused",
                actions: [
                  "cancelPendingEdit",
                  "setValueFromInput",
                  "syncInputValue",
                  "requestSuggestions",
                  "invokeOnOpen",
                ],
              },
              {
                // Reopens even if the list comes back unchanged
                guard: and("isInteractive", "hasSuggestions"),
                target: "open.focused",
                actions: [
                  "cancelPendingEdit",
                  "setValueFromInput",
                  "syncInputValue",
                  "requestSuggestions",
                  "invokeOnOpen",
                ],
              },
              {
                target: "closed.focused",
                actions: ["cancelPendingEdit", "setValueFromInput", "syncInputValue", "requestSuggestions"],
              },
            ],
            "CARET.CHANGE": {
              guard: "caretMoved",
              actions: ["setCaretFromEvent", "requestSuggestions"],
            },
            "INPUT.ARROW_DOWN": [
              {
                guard: and("isInteractive", "hasSuggestions", "isOpenControlled"),
                actions: ["invokeOnOpen"],
              },
              {
                guard: and("isInteractive", "hasSuggestions"),
                target: "open.focused",
                actions: ["highlightFirstItem", "invokeOnOpen"],
              },
              {
                target: "closed.focused",
                actions: ["requestSuggestions"],
              },
            ],
            "INPUT.ARROW_UP": [
              {
                guard: and("isInteractive", "hasSuggestions", "isOpenControlled"),
                actions: ["invokeOnOpen"],
              },
              {
                guard: and("isInteractive", "hasSuggestions"),
                target: "open.focused",
                actions: ["highlightLastItem", "invokeOnOpen"],
              },
              {
                target: "closed.focused",
                actions: ["requestSuggestions"],
              },
            ],
            "OPEN.SET": [
              {
                guard: and("isInteractive", "isOpenEvent", "hasSuggestions", "isOpenControlled"),
                actions: ["invokeOnOpen"],
              },
              {
                guard: and("isInteractive", "isOpenEvent", "hasSuggestions"),
                target: "open.focused",
                actions: ["invokeOnOpen"],
              },
            ],
            "CONTROLLED.OPEN": {
              target: "open.focused",
            },
            "INPUT.ENTER": {
              actions: ["invokeOnSubmit"],
            },
            "CLEAR_TRIGGER.CLICK": {
              target: "closed.focused",
              actions: ["clearValue", "focusInput"],
            },
          },
        },
      },
    },

    open: {
      tags: ["open"],
      effects: ["trackPlacement", "trackDismissableLayer"],
      on: {
        "ITEM.POINTER_MOVE": {
          actions: ["setPointerHighlight"],
        },
        "ITEM.POINTER_LEAVE": {
          actions: ["clearHighlightedValue"],
        },
        "ITEM.CLICK": {
          actions: ["selectItem"],
        },
      },
      initial: "idle",
      states: {
        // The input is blurred: from `inline`, `defaultOpen` or a controlled `open`
        idle: {
          entry: ["refreshSuggestions"],
          on: {
            "INPUT.FOCUS": {
              target: "open.focused",
              actions: ["setCaretFromEvent", "requestSuggestions"],
            },
            "COLLECTION.CHANGE": {
              actions: ["clearStaleHighlight"],
            },
            "LAYER.INTERACT_OUTSIDE": [
              {
                guard: "isOpenControlled",
                actions: ["clearHighlightedValue", "invokeOnClose"],
              },
              {
                target: "closed.idle",
                actions: ["clearHighlightedValue", "invokeOnClose"],
              },
            ],
            "LAYER.ESCAPE": [
              {
                guard: "isOpenControlled",
                actions: ["clearHighlightedValue", "invokeOnClose"],
              },
              {
                target: "closed.idle",
                actions: ["clearHighlightedValue", "invokeOnClose"],
              },
            ],
            "OPEN.SET": [
              {
                guard: and(not("isOpenEvent"), "isOpenControlled"),
                actions: ["invokeOnClose"],
              },
              {
                guard: not("isOpenEvent"),
                target: "closed.idle",
                actions: ["clearHighlightedValue", "invokeOnClose"],
              },
            ],
            "CONTROLLED.CLOSE": {
              target: "closed.idle",
              actions: ["clearHighlightedValue"],
            },
            "CLEAR_TRIGGER.CLICK": {
              actions: ["clearValue", "focusInput"],
            },
          },
        },

        focused: {
          tags: ["focused"],
          effects: ["trackCaret"],
          // A keyboard pick only continues into the next list while the popup stays open
          exit: ["clearPendingHighlight"],
          on: {
            "INPUT.BLUR": [
              {
                guard: and(not("isFocusInContent"), "isInline"),
                target: "open.idle",
                actions: ["abortRequest", "clearHighlightedValue"],
              },
              {
                guard: and(not("isFocusInContent"), "isOpenControlled"),
                target: "open.idle",
                actions: ["abortRequest", "clearHighlightedValue", "invokeOnClose"],
              },
              {
                guard: not("isFocusInContent"),
                target: "closed.idle",
                actions: ["abortRequest", "clearHighlightedValue", "invokeOnClose"],
              },
            ],
            // Focus can rest in the popup after a tap, so the input's blur isn't the only way out
            "LAYER.INTERACT_OUTSIDE": [
              {
                guard: "isOpenControlled",
                target: "open.idle",
                actions: ["abortRequest", "clearHighlightedValue", "invokeOnClose"],
              },
              {
                target: "closed.idle",
                actions: ["abortRequest", "clearHighlightedValue", "invokeOnClose"],
              },
            ],
            "INPUT.CHANGE": {
              actions: [
                "cancelPendingEdit",
                "setValueFromInput",
                "syncInputValue",
                "clearHighlightedValue",
                "requestSuggestions",
              ],
            },
            "CARET.CHANGE": {
              guard: "caretMoved",
              actions: ["setCaretFromEvent", "clearHighlightedValue", "requestSuggestions"],
            },
            "COLLECTION.CHANGE": [
              {
                // Stays open: the content hides while it's empty, and shows again with the next list
                guard: and(not("hasSuggestions"), "isOpenControlled"),
                actions: ["clearHighlightedValue"],
              },
              {
                guard: not("hasSuggestions"),
                target: "closed.focused",
                actions: ["clearHighlightedValue", "invokeOnClose"],
              },
              {
                actions: ["clearStaleHighlight", "highlightNextIfPending"],
              },
            ],
            "INPUT.ARROW_DOWN": {
              actions: ["highlightNextItem"],
            },
            "INPUT.ARROW_UP": {
              actions: ["highlightPrevItem"],
            },
            "INPUT.ENTER": [
              {
                guard: "hasHighlightedItem",
                actions: ["selectHighlightedItem"],
              },
              {
                guard: "isInline",
                actions: ["invokeOnSubmit"],
              },
              {
                guard: "isOpenControlled",
                actions: ["invokeOnSubmit", "invokeOnClose"],
              },
              {
                target: "closed.dismissed",
                actions: ["invokeOnSubmit", "invokeOnClose"],
              },
            ],
            "INPUT.TAB": {
              guard: "hasHighlightedItem",
              actions: ["selectHighlightedItem"],
            },
            "LAYER.ESCAPE": [
              {
                guard: "isOpenControlled",
                actions: ["clearHighlightedValue", "invokeOnClose"],
              },
              {
                target: "closed.dismissed",
                actions: ["clearHighlightedValue", "invokeOnClose"],
              },
            ],
            // Inline lists have no layer to dismiss: Escape only drops the highlight
            "INPUT.ESCAPE": {
              actions: ["clearHighlightedValue"],
            },
            "OPEN.SET": [
              {
                guard: and(not("isOpenEvent"), "isOpenControlled"),
                actions: ["invokeOnClose"],
              },
              {
                guard: not("isOpenEvent"),
                target: "closed.dismissed",
                actions: ["clearHighlightedValue", "invokeOnClose"],
              },
            ],
            "CONTROLLED.CLOSE": {
              target: "closed.dismissed",
              actions: ["clearHighlightedValue"],
            },
            "CLEAR_TRIGGER.CLICK": {
              actions: ["clearValue", "clearHighlightedValue", "focusInput"],
            },
          },
        },
      },
    },
  },

  implementations: {
    guards: {
      hasSuggestions: ({ prop }) => prop("collection").size > 0 || !!prop("loading") || !!prop("showEmpty"),
      hasHighlightedItem: ({ context, prop, computed }) =>
        computed("interactive") && isSelectable(prop("collection"), context.get("highlightedValue")),
      isOpenEvent: ({ event }) => !!event.open,
      isInline: ({ prop }) => !!prop("inline"),
      isOpenControlled: ({ prop }) => prop("open") != null || !!prop("inline"),
      isFocusInContent: ({ event }) => !!event.focusInContent,
      isInteractive: ({ computed }) => computed("interactive"),
      caretMoved: ({ context, event }) => event.caret !== context.get("caret"),
    },

    effects: {
      // Keyboard, pointer and script all move the caret, so read it from the selection
      trackCaret({ scope, send }) {
        return trackCaret(dom.getInputEl(scope), (caret) => send({ type: "CARET.CHANGE", caret }))
      },

      // The highlight layer sits behind the input and scrolls with it
      trackScrollSync({ scope }) {
        const inputEl = dom.getInputEl(scope)
        if (!inputEl) return
        return addDomEvent(inputEl, "scroll", () => syncScroll(scope))
      },

      trackPlacement({ context, prop, scope }) {
        if (prop("inline")) return
        const anchorEl = () => dom.getControlEl(scope)
        const positionerEl = () => dom.getPositionerEl(scope)
        context.set("currentPlacement", prop("positioning").placement)
        return getPlacement(anchorEl, positionerEl, {
          ...prop("positioning"),
          defer: true,
          onComplete(data: { placement: Placement }) {
            context.set("currentPlacement", data.placement)
          },
        })
      },

      trackDismissableLayer({ context, prop, scope, send }) {
        if (prop("inline")) return
        const contentEl = () => dom.getContentEl(scope)
        return trackDismissableElement(contentEl, {
          type: "listbox",
          defer: true,
          getRootNode: scope.getRootNode,
          onLayerChange(layer) {
            context.set("layer", layer)
          },
          exclude: () => [dom.getControlEl(scope)],
          closeWatcher: true,
          onDismiss(details) {
            if (details.reason === "close-watcher") {
              send({ type: "LAYER.ESCAPE" })
              return
            }
            if (details.reason === "escape-key") {
              details.event?.stopPropagation()
              send({ type: "LAYER.ESCAPE" })
              return
            }
            send({ type: "LAYER.INTERACT_OUTSIDE" })
          },
        })
      },

      trackFormControlState({ context, prop, scope, send }) {
        return trackFormControl(dom.getInputEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            send({ type: "VALUE.RESET", value: prop("defaultValue") })
          },
        })
      },
    },

    actions: {
      setValueFromInput({ context, refs, event, flush }) {
        const editReason = refs.get("editReason")
        // Typing after a pick drops the pending highlight
        if (!editReason) refs.set("highlightNext", null)
        refs.set("valueReason", editReason ?? "input-change")
        refs.set("editReason", undefined)
        // Render before the next frame, so `syncInputValue` doesn't take a slow owner for a refusal
        flush(() => context.set("value", event.value))
        context.set("caret", event.caret ?? event.value.length)
      },

      setValue({ context, refs, event, scope }) {
        refs.set("valueReason", "script")
        context.set("value", event.value)
        context.set("caret", event.value.length)
        refs.get("caretFrame").request(() => restoreCaret(scope, event.value.length))
      },

      clearValue(params) {
        const reason = (params.event.src as ValueChangeReason | undefined) ?? "script"
        commitEdit(params, { value: "", caret: 0, reason })
      },

      // The fallback when a native edit isn't possible
      applyValue({ context, refs, event, scope, prop }) {
        refs.set("valueReason", event.reason)
        context.set("value", event.value)
        context.set("caret", event.caret)
        refs.get("caretFrame").request(() => restoreCaret(scope, event.caret))
        if (event.item != null) prop("onSuggestionSelect")?.({ item: event.item, value: event.value })
      },

      setCaretFromEvent({ context, scope, event }) {
        const caret = event.caret ?? dom.getInputEl(scope)?.selectionStart ?? context.get("value").length
        context.set("caret", caret)
      },

      selectHighlightedItem(params) {
        const { context, event } = params
        selectItem(params, context.get("highlightedValue"), event.type === "INPUT.ENTER")
      },

      selectItem(params) {
        selectItem(params, params.event.value, false)
      },

      syncInputElement({ context, scope }) {
        const inputEl = dom.getInputEl(scope)
        if (!inputEl) return
        const value = context.get("value")
        // assign even if unchanged: React's value tracker only sees assignments
        inputEl.value = value
        raf(() => syncScroll(scope))
      },

      // The browser resets the input after the event, and empties it when it has no `value` attribute
      syncInputAfterReset({ context, refs, scope }) {
        refs.get("resetFrame").request(() => {
          const inputEl = dom.getInputEl(scope)
          if (inputEl) inputEl.value = context.get("value")
        })
      },

      requestSuggestions(params) {
        requestSuggestions(params)
      },

      // The value prop changed, or the owner refused an edit: ask again for the text that's shown
      refreshSuggestions(params) {
        const { state, refs, context, scope } = params
        const value = context.get("value")
        if (!isActive(state) || refs.get("requestedValue") === value) return
        const caret = dom.getInputEl(scope)?.selectionStart ?? context.get("caret")
        context.set("caret", Math.min(caret, value.length))
        requestSuggestions(params)
      },

      // A controlled owner may keep its own text: once it has answered, ask again for what it kept
      refreshIfRefused({ refs, send }) {
        refs.get("syncFrame").request(() => send({ type: "SUGGESTIONS.REFRESH" }))
      },

      // Keep the list fresh while someone can see it or is typing
      requestSuggestionsIfActive(params) {
        if (!isActive(params.state)) return
        requestSuggestions(params)
      },

      syncOpenProp({ prop: getProp, send }) {
        const open = getProp("open")
        if (open == null || getProp("inline")) return
        send({ type: open ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE" })
      },

      abortRequest({ refs }) {
        refs.get("controller")?.abort()
        refs.set("controller", null)
        refs.set("requestedValue", null)
        refs.set("highlightNext", null)
      },

      cancelFrames({ refs }) {
        refs.get("caretFrame").cancel()
        refs.get("editFrame").cancel()
        refs.get("syncFrame").cancel()
        refs.get("resetFrame").cancel()
      },

      // A native edit fires `input` from inside its own frame, so this only drops edits still waiting
      cancelPendingEdit({ refs }) {
        if (refs.get("editReason")) return
        refs.get("editFrame").cancel()
      },

      // A controlled value can refuse the edit: put the input back to what the owner kept
      syncInputValue({ context, scope, event, send }) {
        // Not a frame: the owner has answered by now, and the next key must land on the restored text
        queueMicrotask(() => {
          const inputEl = dom.getInputEl(scope)
          const value = context.get("value")
          if (!inputEl || value === event.value) return
          // Some frameworks have put the text back already, which moves the caret to the end
          if (inputEl.value !== event.value && inputEl.value !== value) return
          const caret = event.caret ?? event.value.length
          inputEl.value = value
          restoreCursor(inputEl, { value: event.value, start: caret, end: caret })
          syncScroll(scope)
          send({ type: "SUGGESTIONS.REFRESH" })
        })
      },

      highlightFirstItem(params) {
        setHighlight(params, getNavigation(params).first, "keyboard")
      },

      highlightLastItem(params) {
        setHighlight(params, getNavigation(params).last, "keyboard")
      },

      highlightNextItem(params) {
        const { context, prop: getProp } = params
        const value = getNavigation(params).next(context.get("highlightedValue"), getProp("loopFocus"))
        if (value == null) return
        setHighlight(params, value, "keyboard")
      },

      highlightPrevItem(params) {
        const { context, prop: getProp } = params
        const value = getNavigation(params).prev(context.get("highlightedValue"), getProp("loopFocus"))
        if (value == null) return
        setHighlight(params, value, "keyboard")
      },

      setPointerHighlight(params) {
        setHighlight(params, params.event.value, "pointer")
      },

      setHighlightedValue(params) {
        setHighlight(params, params.event.value, "script")
      },

      clearHighlightedValue(params) {
        setHighlight(params, null, undefined)
      },

      clearStaleHighlight(params) {
        const { context, prop: getProp } = params
        if (getProp("collection").has(context.get("highlightedValue"))) return
        setHighlight(params, null, undefined)
      },

      clearPendingHighlight({ refs }) {
        refs.set("highlightNext", null)
      },

      // After picking a partial suggestion with the keyboard, keep going: highlight the next list's first item
      highlightNextIfPending(params) {
        const { refs, prop: getProp } = params
        const picked = refs.get("highlightNext")
        if (picked == null) return

        const first = getNavigation(params).first
        // Still loading the next list: wait for it
        if (first == null && getProp("loading")) return

        refs.set("highlightNext", null)
        // The same item again means the pick didn't move on, so stop instead of looping
        if (first === picked) return
        setHighlight(params, first, "script")
      },

      scrollToHighlightedItem({ context, scope }) {
        const itemEl = dom.getItemEl(scope, context.get("highlightedValue"))
        scrollToNearest(itemEl, { rootEl: dom.getListEl(scope) })
      },

      focusInput({ scope, refs, context }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getControlEl(scope), dom.getContentEl(scope)]
        refs.get("caretFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const inputEl = dom.getInputEl(scope)
          if (!inputEl) return
          inputEl.focus({ preventScroll: true })
          setCaret(inputEl, context.get("caret"))
        })
      },

      invokeOnSubmit({ context, prop: getProp, computed }) {
        getProp("onSubmit")?.({
          value: context.get("value"),
          tokens: computed("tokens"),
        })
      },

      invokeOnOpen({ prop: getProp }) {
        getProp("onOpenChange")?.({ open: true })
      },

      invokeOnClose({ prop: getProp }) {
        getProp("onOpenChange")?.({ open: false })
      },
    },
  },
})

/* -----------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------*/

type MachineParams = Params<QueryInputSchema>

/** Focused, or showing its list while blurred */
function isActive(state: MachineParams["state"]) {
  return state.hasTag("focused") || state.hasTag("open")
}

function getNavigation(params: MachineParams) {
  return createListNavigation(params.prop("collection"))
}

function setHighlight(params: MachineParams, value: string | null, reason: HighlightChangeReason | undefined) {
  const { context, refs } = params
  refs.set("highlightReason", reason)
  context.set("highlightedValue", value)
  refs.set("highlightReason", undefined)
}

function requestSuggestions(params: MachineParams) {
  const { context, refs, prop, event, computed } = params
  // Read-only and disabled inputs still track the caret, but don't ask
  if (!computed("interactive")) return

  refs.get("controller")?.abort()

  const controller = new AbortController()
  refs.set("controller", controller)

  // A controlled value isn't updated until the parent re-renders, so prefer the typed text
  const fromEvent = ["INPUT.CHANGE", "VALUE.APPLY", "VALUE.SET", "VALUE.RESET"].includes(event.type)
  const value = fromEvent ? (event.value as string) : context.get("value")
  const caret = fromEvent ? (event.caret ?? value.length) : context.get("caret")
  const tokens = fillTokenGaps(value, prop("tokenize")(value))
  const activeToken = getActiveToken(tokens, caret)
  refs.set("requestedValue", value)

  prop("onSuggestionRequest")?.({
    value,
    caret,
    tokens,
    activeToken,
    previousToken: getPreviousToken(tokens, caret, activeToken),
    signal: controller.signal,
  })
}

function selectItem(params: MachineParams, itemValue: string | null, keepGoing: boolean) {
  const { context, refs, prop, computed } = params
  const collection = prop("collection")
  const item = collection.find(itemValue)
  if (item == null || !isSelectable(collection, itemValue) || !computed("interactive")) return

  const details: ApplySuggestionDetails = {
    item,
    value: context.get("value"),
    caret: context.get("caret"),
    tokens: computed("tokens"),
    activeToken: computed("activeToken"),
    text: collection.stringifyItem(item) ?? "",
  }

  const result = (prop("applySuggestion") ?? replaceActiveToken)(details)

  // Focus moved into the popup on a tap: take it back now, while the tap still counts, so the keyboard stays up
  const inputEl = dom.getInputEl(params.scope)
  if (inputEl && !isActiveElement(inputEl)) inputEl.focus({ preventScroll: true })

  setHighlight(params, null, undefined)

  // Caret right after text, not a space: the token isn't finished, so its next suggestions follow
  const unfinished = result.caret > 0 && !SPACE_RE.test(result.value[result.caret - 1])
  refs.set("highlightNext", keepGoing && unfinished ? (collection.getItemValue(item) ?? null) : null)

  commitEdit(params, { value: result.value, caret: result.caret, reason: "item-select", item })
}

interface Edit {
  value: string
  caret: number
  reason: ValueChangeReason
  item?: CollectionItem | undefined
}

/**
 * Edits the input natively so the browser can undo it. The edit fires `input`, which updates the value.
 * It waits a frame: a framework re-applying the input's value during this update would wipe the undo history.
 */
function commitEdit(params: MachineParams, edit: Edit) {
  const { context, refs, scope, send, prop } = params
  const from = context.get("value")

  refs.get("editFrame").request(() => {
    // Typed during the frame: the edit was worked out from older text, so drop it
    const inputEl = dom.getInputEl(scope)
    if (context.get("value") !== from || (inputEl && inputEl.value !== from)) return

    refs.set("editReason", edit.reason)

    if (replaceInputText(inputEl, edit.value, edit.caret)) {
      // Same text: no `input` event follows to take the reason, so clear it here
      if (edit.value === from) refs.set("editReason", undefined)
      if (edit.item != null) prop("onSuggestionSelect")?.({ item: edit.item, value: edit.value })
      return
    }

    refs.set("editReason", undefined)
    send({ type: "VALUE.APPLY", ...edit })
  })
}
