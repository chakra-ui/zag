import { setup, type Params, type Transition } from "@zag-js/core"
import { isDismissable, trackDismissableElement, type LayerSnapshot } from "@zag-js/dom-query/dismissable"
import {
  addDomEvent,
  AnimationFrame,
  clickIfLink,
  getModifierKeys,
  isApple,
  isFocusOutside,
  raf,
  type ModifierKeys,
} from "@zag-js/dom-query"
import { isTypingAtEnd } from "@zag-js/dom-query/caret"
import { trackFormReset } from "@zag-js/dom-query/form"
import { createSharedMutationObserver } from "@zag-js/dom-query/observe"
import { scrollIntoView, scrollToNearest } from "@zag-js/dom-query/scroll"
import { getInteractionModality, setInteractionModality, trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import { getPlacement } from "@zag-js/popper"
import { isBoolean } from "@zag-js/utils/guard"
import { mergeWithDefault } from "@zag-js/utils/object"
import { createFilter } from "@zag-js/utils/search"
import { collection } from "./autocomplete.collection"
import * as dom from "./autocomplete.dom"
import { defaultTranslations } from "./autocomplete.translations"
import type {
  AutocompleteSchema,
  HighlightChangeReason,
  OpenChangeReason,
  Placement,
  ValueChangeReason,
} from "./autocomplete.types"
import { skipsFocus } from "./utils/touch"

const { and, or, createMachine, choose } = setup<AutocompleteSchema>()

/** How long the text and results must stay unchanged before the count is announced */
const RESULTS_ANNOUNCEMENT_DELAY = 1000

const activeDescendantObserver = /* @__PURE__ */ createSharedMutationObserver({
  subtree: true,
  attributeFilter: ["aria-activedescendant"],
})

type Actions = string[]

/** Opens, or only notifies when `open` is controlled */
const openWith = (actions: Actions = []): Transition<AutocompleteSchema, never>[] => [
  { guard: "isOpenControlled", actions: [...actions, "invokeOnOpen"] },
  { target: "open", actions: [...actions, "invokeOnOpen"] },
]

/** Closes, or only notifies when `open` is controlled, and leaves focus where it is */
const closeWith = (
  target: "closed.focused" | "closed.idle",
  actions: Actions = [],
): Transition<AutocompleteSchema, never>[] => [
  { guard: "isOpenControlled", actions: [...actions, "invokeOnClose"] },
  { target, actions: [...actions, "invokeOnClose"] },
]

/** Closes and returns focus to the input, unless a tap asked to leave focus where it is */
const closeAndFocusWith = (actions: Actions = []): Transition<AutocompleteSchema, never>[] => [
  { guard: "isOpenControlled", actions: [...actions, "invokeOnClose"] },
  { guard: "skipFocus", target: "closed.idle", actions: [...actions, "invokeOnClose"] },
  { target: "closed.focused", actions: [...actions, "invokeOnClose", "setFinalFocus"] },
]

export const machine = createMachine({
  props({ props }) {
    return {
      mode: "list",
      locale: "en-US",
      loopFocus: true,
      highlightOnHover: true,
      pageSize: 10,
      openOnClick: false,
      openOnChange: true,
      openOnKeyPress: true,
      defaultValue: "",
      navigate(details) {
        clickIfLink(details.node, details.modifiers)
      },
      collection: collection.empty(),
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
    return prop("open") || prop("defaultOpen") ? "open" : "closed.idle"
  },

  refs() {
    return {
      closeRequest: undefined,
      highlightReason: undefined,
      liveRegion: null,
      resultsRegion: null,
      suggesting: false,
      completing: false,
      highlightFrame: AnimationFrame.create(),
      initialFocusFrame: AnimationFrame.create(),
      finalFocusFrame: AnimationFrame.create(),
      reconcileFrame: AnimationFrame.create(),
      resetFrame: AnimationFrame.create(),
    }
  },

  exit: ["cancelFrames"],

  effects: ["trackFormReset"],

  context({ prop, bindable, getEvent, getRefs }) {
    return {
      layer: bindable<LayerSnapshot | null>(() => ({ defaultValue: null })),
      currentPlacement: bindable<Placement | undefined>(() => ({ defaultValue: undefined })),
      value: bindable<string>(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value) {
          const event = getEvent()
          const reason = (event.previousEvent || event).src as ValueChangeReason | undefined
          prop("onValueChange")?.({ value, reason })
        },
      })),
      highlightedValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultHighlightedValue") ?? null,
        value: prop("highlightedValue"),
        onChange(value) {
          const highlightedItem = prop("collection").find(value)
          prop("onHighlightChange")?.({
            highlightedValue: value,
            highlightedItem,
            reason: getRefs().get("highlightReason"),
          })
        },
      })),
      preview: bindable<string | null>(() => ({ defaultValue: null })),
      // Not a ref: input props can be cached, and a stale one would be written over the text
      composingText: bindable<string | null>(() => ({ defaultValue: null })),
      highlightedItem: bindable(() => ({
        defaultValue: prop("collection").find(prop("highlightedValue") ?? prop("defaultHighlightedValue")),
      })),
    }
  },

  computed: {
    isInteractive: ({ prop }) => !(prop("readOnly") || prop("disabled")),
    inlineCompletion: ({ prop }) => !prop("readOnly") && (prop("mode") === "both" || prop("mode") === "inline"),
  },

  watch({ context, prop, track, action, send }) {
    track([() => context.get("value")], () => {
      action(["syncInputText", "announceResults"])
    })
    track([() => context.get("highlightedValue")], () => {
      action(["syncHighlightedItem", "previewHighlightedItem", "announceHighlightedItem"])
    })
    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
    track([() => prop("collection").toString()], () => {
      send({ type: "CHILDREN_CHANGE" })
      action(["announceResults"])
    })
    track([() => prop("loading")], () => {
      action(["announceResults"])
    })
  },

  on: {
    "VALUE.SET": { actions: ["setValue"] },
    "VALUE.RESET": { actions: ["clearPreview", "resetValue", "syncInputAfterReset"] },
    "ITEM.SELECT": { actions: ["selectItem"] },
    "HIGHLIGHTED_VALUE.SET": { actions: ["stopSuggesting", "setHighlightedValue"] },
    "POSITIONING.SET": { actions: ["reposition"] },
  },

  entry: choose([{ guard: "autoFocus", actions: ["setInitialFocus"] }]),

  states: {
    closed: {
      tags: ["closed"],
      initial: "idle",
      // runs after the closing transition, so a preview it did not commit is undone
      entry: ["restoreInputText", "clearHighlightedValue", "stopSuggesting"],
      states: {
        idle: {
          entry: ["clearComposingText"],
          on: {
            "CONTROLLED.OPEN": { target: "open", actions: ["setInitialFocus"] },
            "INPUT.FOCUS": { target: "focused" },
            "INPUT.CLICK": openWith(),
            "TRIGGER.CLICK": openWith(["setInitialFocus"]),
            OPEN: openWith(["setInitialFocus"]),
            "VALUE.CLEAR": [
              { guard: "skipFocus", actions: ["clearValue"] },
              { target: "focused", actions: ["clearValue", "setInitialFocus"] },
            ],
          },
        },
        focused: {
          tags: ["focused"],
          exit: ["cancelFinalFocus"],
          on: {
            "CONTROLLED.OPEN": { target: "open" },
            "INPUT.BLUR": { target: "idle" },
            "LAYER.INTERACT_OUTSIDE": { target: "idle" },
            "INPUT.CHANGE": [
              {
                guard: and("isOpenControlled", "openOnChange"),
                actions: [
                  "startSuggesting",
                  "setInputValue",
                  "reconcileInputValue",
                  "highlightSuggestion",
                  "invokeOnOpen",
                ],
              },
              {
                guard: "openOnChange",
                target: "open",
                actions: [
                  "startSuggesting",
                  "setInputValue",
                  "reconcileInputValue",
                  "highlightSuggestion",
                  "invokeOnOpen",
                ],
              },
              { actions: ["setInputValue", "reconcileInputValue"] },
            ],
            "INPUT.ARROW_DOWN": [
              { guard: and("inlineCompletion", "isOpenControlled"), actions: ["invokeOnOpen"] },
              { guard: "inlineCompletion", target: "open", actions: ["invokeOnOpen"] },
              ...openWith(["highlightFirstItem"]),
            ],
            "INPUT.ARROW_UP": [
              { guard: and("inlineCompletion", "isOpenControlled"), actions: ["invokeOnOpen"] },
              { guard: "inlineCompletion", target: "open", actions: ["invokeOnOpen"] },
              ...openWith(["highlightLastItem"]),
            ],
            "INPUT.CLICK": openWith(),
            "TRIGGER.CLICK": openWith(["setInitialFocus"]),
            OPEN: openWith(),
            "VALUE.CLEAR": { actions: ["clearValue"] },
          },
        },
      },
    },

    open: {
      tags: ["open", "focused"],
      exit: ["cancelHighlightFrame", "cancelResultsAnnouncement"],
      effects: [
        "trackCloseRequest",
        "trackFocusVisible",
        "trackDismissableLayer",
        "trackPlacement",
        "trackLiveRegion",
        "scrollToHighlightedItem",
      ],
      on: {
        "CONTROLLED.CLOSE": [
          { guard: "restoreFocus", target: "closed.focused", actions: ["setFinalFocus"] },
          { target: "closed.idle" },
        ],
        CHILDREN_CHANGE: [
          { guard: and("isSuggesting", or("autoHighlight", "isCompleting")), actions: ["highlightSuggestion"] },
          { guard: "isHighlightedItemRemoved", actions: ["clearHighlightedValue"] },
        ],
        "INPUT.CHANGE": [
          {
            guard: and("autoHighlight", "inlineCompletion"),
            actions: ["clearPreview", "startSuggesting", "setInputValue", "reconcileInputValue", "highlightSuggestion"],
          },
          {
            guard: "autoHighlight",
            actions: [
              "clearPreview",
              "startSuggesting",
              "setInputValue",
              "reconcileInputValue",
              "highlightSuggestion",
              "scrollToTop",
            ],
          },
          {
            actions: [
              "clearPreview",
              "startSuggesting",
              "setInputValue",
              "reconcileInputValue",
              "clearHighlightedValue",
              "highlightSuggestion",
              "scrollToTop",
            ],
          },
        ],
        "INPUT.ARROW_DOWN": [
          {
            guard: and("inlineCompletion", "isLastItemHighlighted"),
            actions: ["stopSuggesting", "unhighlightWithKeyboard", "scrollToTop"],
          },
          { actions: ["stopSuggesting", "highlightNextItem"] },
        ],
        "INPUT.ARROW_UP": [
          {
            guard: and("inlineCompletion", "isFirstItemHighlighted"),
            actions: ["stopSuggesting", "unhighlightWithKeyboard"],
          },
          { actions: ["stopSuggesting", "highlightPrevItem"] },
        ],
        "PREVIEW.COMMIT": { guard: "hasPreview", actions: ["commitPreview", "stopSuggesting"] },
        "INPUT.PAGE_DOWN": { actions: ["stopSuggesting", "highlightNextPage"] },
        "INPUT.PAGE_UP": { actions: ["stopSuggesting", "highlightPrevPage"] },
        "ITEM.POINTER_MOVE": { actions: ["stopSuggesting", "highlightItem"] },
        "ITEM.POINTER_LEAVE": { actions: ["unhighlightItem"] },
        "INPUT.ENTER": [
          {
            guard: and("hasHighlightedItem", "isOpenControlled"),
            actions: ["selectHighlightedItem", "invokeOnClose", "submitOnSelect"],
          },
          {
            guard: "hasHighlightedItem",
            target: "closed.focused",
            actions: ["selectHighlightedItem", "invokeOnClose", "submitOnSelect"],
          },
          // nothing highlighted: the text stands and Enter submits the form
          ...closeWith("closed.focused"),
        ],
        "ITEM.CLICK": closeAndFocusWith(["selectItem", "submitOnSelect"]),
        "TRIGGER.CLICK": closeAndFocusWith(),
        CLOSE: closeAndFocusWith(),
        "LAYER.ESCAPE": closeAndFocusWith(),
        "LAYER.INTERACT_OUTSIDE": closeWith("closed.idle", ["commitPreview"]),
        "VALUE.CLEAR": closeAndFocusWith(["clearValue"]),
      },
    },
  },

  implementations: {
    guards: {
      autoFocus: ({ prop }) => !!prop("autoFocus"),
      autoHighlight: ({ prop }) => !!prop("autoHighlight"),
      inlineCompletion: ({ computed }) => computed("inlineCompletion"),
      isOpenControlled: ({ prop }) => prop("open") != null,
      isSuggesting: ({ refs }) => refs.get("suggesting"),
      isCompleting: ({ refs }) => refs.get("completing"),
      hasPreview: ({ context }) => context.get("preview") != null,
      hasHighlightedItem: ({ context, prop }) => prop("collection").has(context.get("highlightedValue")),
      isHighlightedItemRemoved: ({ context, prop }) => !prop("collection").has(context.get("highlightedValue")),
      isFirstItemHighlighted: ({ context, prop }) => prop("collection").firstValue === context.get("highlightedValue"),
      isLastItemHighlighted: ({ context, prop }) => prop("collection").lastValue === context.get("highlightedValue"),
      openOnChange: ({ prop, event }) => {
        const openOnChange = prop("openOnChange")
        if (isBoolean(openOnChange)) return openOnChange
        return !!openOnChange?.({ value: event.value, reason: "input-change" })
      },
      skipFocus: ({ event }) => skipsFocus(event),
      restoreFocus: ({ event }) => {
        if (skipsFocus(event)) return false
        const restoreFocus = event.restoreFocus ?? event.previousEvent?.restoreFocus
        return restoreFocus == null ? true : !!restoreFocus
      },
    },

    effects: {
      // A close request lasts until the user's next key or press. On the window, so it's dropped before that
      // key or press asks to close
      trackCloseRequest({ scope, refs }) {
        const forget = () => refs.set("closeRequest", undefined)
        forget()
        const win = scope.getWin()
        const stopKeys = addDomEvent(win, "keydown", forget, { capture: true })
        const stopPresses = addDomEvent(win, "pointerdown", forget, { capture: true })
        return () => {
          stopKeys()
          stopPresses()
        }
      },

      trackFormReset({ scope, send }) {
        return trackFormReset(dom.getInputEl(scope), () => send({ type: "VALUE.RESET" }))
      },

      trackFocusVisible({ scope }) {
        return trackFocusVisible({ root: scope.getRootNode?.() })
      },
      trackDismissableLayer({ send, prop, scope, context }) {
        return trackDismissableElement(() => dom.getContentEl(scope), {
          type: "listbox",
          defer: true,
          getRootNode: scope.getRootNode,
          onLayerChange(layer) {
            context.set("layer", layer)
          },
          exclude: () => [dom.getInputEl(scope), dom.getTriggerEl(scope), dom.getClearTriggerEl(scope)],
          // read on each attempt, so a change while open applies
          dismissable: (details) => isDismissable(prop("dismissable"), details),
          closeWatcher: prop("dismissable") !== false,
          onDismiss(details) {
            if (details.reason === "close-watcher") {
              send({ type: "LAYER.ESCAPE", src: "close-watcher" })
              return
            }
            if (details.reason === "escape-key") {
              details.event?.stopPropagation()
              send({ type: "LAYER.ESCAPE", src: "escape-key" })
              return
            }
            send({ type: "LAYER.INTERACT_OUTSIDE", src: "interact-outside", restoreFocus: false })
          },
        })
      },
      trackPlacement({ context, prop, scope }) {
        const anchorEl = () => dom.getControlEl(scope) || dom.getInputEl(scope)
        context.set("currentPlacement", prop("positioning").placement)
        return getPlacement(anchorEl, () => dom.getPositionerEl(scope), {
          ...prop("positioning"),
          defer: true,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },
      trackLiveRegion({ refs, scope }) {
        const root = () => dom.getRootEl(scope)
        const liveRegion = createLiveRegion({ level: "assertive", document: scope.getDoc(), root })
        const resultsRegion = createLiveRegion({ level: "polite", document: scope.getDoc(), root })
        refs.set("liveRegion", liveRegion)
        refs.set("resultsRegion", resultsRegion)
        return () => {
          liveRegion.destroy()
          resultsRegion.destroy()
          refs.set("liveRegion", null)
          refs.set("resultsRegion", null)
        }
      },
      scrollToHighlightedItem({ context, prop, scope }) {
        const cleanups: VoidFunction[] = []
        const exec = (immediate: boolean) => {
          if (getInteractionModality() === "pointer") return
          const highlightedValue = context.get("highlightedValue")
          if (!highlightedValue) return
          const scrollToIndexFn = prop("scrollToIndexFn")
          if (scrollToIndexFn) {
            scrollToIndexFn({
              index: prop("collection").indexOf(highlightedValue),
              immediate,
              getElement: () => dom.getItemEl(scope, highlightedValue),
            })
            return
          }
          const itemEl = dom.getItemEl(scope, highlightedValue)
          const listEl = dom.getListEl(scope)
          cleanups.push(
            raf(() => {
              if (immediate) scrollIntoView(itemEl, { rootEl: listEl, block: "center" })
              else scrollToNearest(itemEl, { rootEl: listEl })
            }, scope.getWin()),
          )
        }
        cleanups.push(
          raf(() => {
            setInteractionModality("virtual")
            exec(true)
          }, scope.getWin()),
        )
        cleanups.push(
          activeDescendantObserver.observe(scope.getRootNode(), (records) => {
            const inputEl = dom.getInputEl(scope)
            if (records.some((record) => record.target === inputEl)) exec(false)
          }),
        )
        return () => cleanups.forEach((fn) => fn())
      },
    },

    actions: {
      reposition({ context, prop, scope, event }) {
        getPlacement(
          () => dom.getControlEl(scope),
          () => dom.getPositionerEl(scope),
          {
            ...prop("positioning"),
            ...event.options,
            defer: true,
            listeners: false,
            onComplete(data) {
              context.set("currentPlacement", data.placement)
            },
          },
        )
      },
      setValue({ context, event }) {
        context.set("value", event.value)
      },
      resetValue({ context }) {
        context.set("composingText", null)
        context.set("value", context.initial("value"))
      },
      // The browser resets the input after the event, to whatever its `value` attribute holds by then
      syncInputAfterReset({ context, refs, scope }) {
        refs.get("resetFrame").request(() => dom.setInputText(scope, context.get("value")), scope.getWin())
      },
      clearValue({ context }) {
        context.set("value", "")
      },
      setInputValue({ context, event }) {
        context.set("composingText", event.composing ? event.value : null)
        if (event.composing) return
        context.set("value", event.value)
      },
      // A controlled value that ignored the edit puts its own text back
      reconcileInputValue({ context, scope, refs, event }) {
        if (event.composing) return
        refs.get("reconcileFrame").request(() => {
          const value = context.get("value")
          if (value === event.value) return
          dom.setInputText(scope, value, event.selection)
        }, scope.getWin())
      },
      syncInputText({ context, scope, event }) {
        context.set("composingText", null)
        if (event.type === "INPUT.CHANGE") return
        dom.setInputText(scope, context.get("value"))
      },
      selectItem({ context, prop, scope, event }) {
        select({ context, prop, scope }, event.value, event.modifiers)
      },
      selectHighlightedItem({ context, prop, scope, event }) {
        select({ context, prop, scope }, context.get("highlightedValue"), event.modifiers)
      },
      previewHighlightedItem({ context, prop, scope, computed, event }) {
        if (!computed("inlineCompletion") || !event.keypress) return
        const highlightedValue = context.get("highlightedValue")
        const preview = highlightedValue ? prop("collection").stringify(highlightedValue) : null
        context.set("preview", preview)
        dom.setInputText(scope, preview ?? context.get("value"))
      },
      commitPreview({ context, prop }) {
        const preview = context.get("preview")
        if (preview == null) return
        context.set("preview", null)
        const label = prop("collection").stringify(context.get("highlightedValue"))
        const sameText = label?.toLocaleLowerCase() === preview.toLocaleLowerCase()
        context.set("value", label && sameText ? label : preview)
      },
      clearComposingText({ context }) {
        context.set("composingText", null)
      },
      clearPreview({ context }) {
        context.set("preview", null)
      },
      restoreInputText({ context, scope }) {
        if (context.get("preview") == null) return
        context.set("preview", null)
        dom.setInputText(scope, context.get("value"))
      },
      setHighlightedValue({ context, refs, event }) {
        setHighlight({ context, refs }, event.value ?? null, "script")
      },
      highlightItem({ context, refs, event }) {
        setHighlight({ context, refs }, event.value, "pointer")
      },
      unhighlightItem({ context, refs }) {
        setHighlight({ context, refs }, null, "pointer")
      },
      unhighlightWithKeyboard({ context, refs }) {
        setHighlight({ context, refs }, null, "keyboard")
      },
      clearHighlightedValue({ context }) {
        context.set("highlightedValue", null)
      },
      // runs before setInputValue, to compare with the previous text
      startSuggesting({ context, refs, computed, event }) {
        refs.set("suggesting", true)
        const typing = !event.composing && isTypingAtEnd(context.get("value"), event.selection)
        refs.set("completing", computed("inlineCompletion") && typing)
      },
      stopSuggesting({ refs }) {
        refs.set("suggesting", false)
        refs.set("completing", false)
        refs.get("highlightFrame").cancel()
      },
      // The list may not be rendered yet, or may change in the same tick as the text
      highlightFirstItem({ context, prop, refs, scope }) {
        refs.get("highlightFrame").request(() => {
          context.set("highlightedValue", prop("collection").firstValue)
        }, scope.getWin())
      },
      highlightSuggestion({ context, prop, refs, scope }) {
        refs.get("highlightFrame").request(() => {
          const collection = prop("collection")
          const value = context.get("value")
          const filter = createFilter({ locale: prop("locale"), sensitivity: "base" })
          const match = refs.get("completing") ? collection.findByPrefix(value, filter.startsWith) : null
          if (match) {
            const label = collection.stringify(match) ?? ""
            const text = value + label.slice(filter.prefixLength(label, value))
            context.set("preview", text)
            dom.setInputCompletion(scope, text, value.length)
            context.set("highlightedValue", match)
            return
          }
          if (context.get("preview") != null) {
            context.set("preview", null)
            dom.setInputText(scope, value)
          }
          // With no text, Enter submits the empty field instead of choosing
          const hasText = !!(context.get("composingText") ?? value)
          context.set("highlightedValue", prop("autoHighlight") && hasText ? collection.firstValue : null)
        }, scope.getWin())
      },
      highlightLastItem({ context, prop, refs, scope }) {
        refs.get("highlightFrame").request(() => {
          context.set("highlightedValue", prop("collection").lastValue)
        }, scope.getWin())
      },
      highlightNextItem({ context, prop, refs }) {
        const collection = prop("collection")
        const current = context.get("highlightedValue")
        let value = current ? collection.getNextValue(current) : collection.firstValue
        if (!value && prop("loopFocus")) value = collection.firstValue
        if (value) setHighlight({ context, refs }, value, "keyboard")
      },
      highlightPrevItem({ context, prop, refs }) {
        const collection = prop("collection")
        const current = context.get("highlightedValue")
        let value = current ? collection.getPreviousValue(current) : collection.lastValue
        if (!value && prop("loopFocus")) value = collection.lastValue
        if (value) setHighlight({ context, refs }, value, "keyboard")
      },
      highlightNextPage({ context, prop, refs }) {
        const collection = prop("collection")
        const current = context.get("highlightedValue")
        const value = collection.has(current)
          ? (collection.getNextValue(current, prop("pageSize"), true) ?? collection.lastValue)
          : collection.firstValue
        if (value) setHighlight({ context, refs }, value, "keyboard")
      },
      highlightPrevPage({ context, prop, refs }) {
        const collection = prop("collection")
        const current = context.get("highlightedValue")
        const value = collection.has(current)
          ? (collection.getPreviousValue(current, prop("pageSize"), true) ?? collection.firstValue)
          : collection.lastValue
        if (value) setHighlight({ context, refs }, value, "keyboard")
      },
      scrollToTop({ prop, scope }) {
        const scrollToIndexFn = prop("scrollToIndexFn")
        if (scrollToIndexFn) {
          const firstValue = prop("collection").firstValue
          scrollToIndexFn({ index: 0, immediate: true, getElement: () => dom.getItemEl(scope, firstValue) })
          return
        }
        const listEl = dom.getListEl(scope)
        if (listEl) listEl.scrollTop = 0
      },
      syncHighlightedItem({ context, prop }) {
        context.set("highlightedItem", prop("collection").find(context.get("highlightedValue")))
      },
      setInitialFocus({ scope, refs, event }) {
        if (skipsFocus(event)) return
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope), dom.getContentEl(scope)]
        refs.get("initialFocusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl === dom.getInputEl(scope)) return
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.focusInputEl(scope)
        }, scope.getWin())
      },
      setFinalFocus({ scope, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope), dom.getContentEl(scope)]
        refs.get("finalFocusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.focusInputEl(scope)
        }, scope.getWin())
      },
      submitOnSelect({ prop, scope }) {
        if (!prop("submitOnSelect")) return
        // after the frameworks commit the chosen text
        queueMicrotask(() => dom.getInputEl(scope)?.form?.requestSubmit())
      },
      cancelFinalFocus({ refs }) {
        refs.get("finalFocusFrame").cancel()
      },
      cancelHighlightFrame({ refs }) {
        refs.get("highlightFrame").cancel()
      },
      cancelFrames({ refs }) {
        refs.get("highlightFrame").cancel()
        refs.get("initialFocusFrame").cancel()
        refs.get("finalFocusFrame").cancel()
        refs.get("reconcileFrame").cancel()
        refs.get("resetFrame").cancel()
      },
      invokeOnOpen({ prop, event }) {
        prop("onOpenChange")?.({ open: true, reason: getOpenChangeReason(event) })
      },
      invokeOnClose({ prop, event, refs }) {
        refs.set("closeRequest", event)
        prop("onOpenChange")?.({ open: false, reason: getOpenChangeReason(event) })
      },
      toggleVisibility({ event, send, prop, refs }) {
        const isOpen = !!prop("open")
        send({
          type: isOpen ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
          // Something else can happen before the owner closes, like new results
          previousEvent: isOpen ? event : (refs.get("closeRequest") ?? event),
        })
      },
      announceHighlightedItem({ context, prop, refs }) {
        if (!isApple()) return
        const label = prop("collection").stringify(context.get("highlightedValue"))
        if (!label) {
          refs.get("liveRegion")?.clear()
          return
        }
        const translations = mergeWithDefault(defaultTranslations, prop("translations"))
        const message = translations.highlightedItem({ label })
        if (message) refs.get("liveRegion")?.announce(message)
      },
      announceResults({ refs, prop }) {
        refs.get("resultsRegion")?.announce(getResultsMessage(prop), RESULTS_ANNOUNCEMENT_DELAY)
      },
      cancelResultsAnnouncement({ refs }) {
        refs.get("resultsRegion")?.cancel()
      },
    },
  },
})

type SelectParams = Pick<Params<AutocompleteSchema>, "context" | "prop" | "scope">

function select({ context, prop, scope }: SelectParams, itemValue: string | null, modifiers?: Partial<ModifierKeys>) {
  const collection = prop("collection")
  if (itemValue == null || !collection.has(itemValue)) return
  const value = collection.stringify(itemValue) ?? ""
  prop("onSelect")?.({ itemValue, value, modifiers: getModifierKeys(modifiers) })
  context.set("preview", null)
  context.set("composingText", null)
  context.set("value", value)
  // the value may not change while the input shows another suggestion
  dom.setInputText(scope, context.get("value"))
}

/** Moves the highlight and records why, for `onHighlightChange` */
function setHighlight(
  { context, refs }: Pick<Params<AutocompleteSchema>, "context" | "refs">,
  value: string | null,
  reason: HighlightChangeReason,
) {
  refs.set("highlightReason", reason)
  context.set("highlightedValue", value)
  refs.set("highlightReason", undefined)
}

function getOpenChangeReason(event: AutocompleteSchema["event"]): OpenChangeReason | undefined {
  return (event.previousEvent || event).src
}

function getResultsMessage(prop: Params<AutocompleteSchema>["prop"]) {
  const translations = mergeWithDefault(defaultTranslations, prop("translations"))
  if (prop("loading")) return translations.loading
  const count = prop("collection").size
  return count === 0 ? translations.noResults : translations.resultsCount(count)
}
