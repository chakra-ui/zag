import {
  type CollectionItem,
  createListNavigation,
  createSelectedItemMap,
  deriveSelectionState,
  exceedsMaxSelected,
  resolveSelectedItems,
  toggleSelectAll,
} from "@zag-js/collection"
import { setup, type Params, type Scope, type TeardownReason, type Transition } from "@zag-js/core"
import { lockScroll } from "@zag-js/dom-query/scroll-lock"
import { isDismissable, trackDismissableElement, type LayerSnapshot } from "@zag-js/dom-query/dismissable"
import {
  addDomEvent,
  AnimationFrame,
  clickIfLink,
  getModifierKeys,
  isApple,
  isFocusOutside,
  nextTick,
  raf,
} from "@zag-js/dom-query"
import { setCaretToEnd } from "@zag-js/dom-query/caret"
import { trackFormControl } from "@zag-js/dom-query/form"
import { createSharedMutationObserver, trackRenderedParts } from "@zag-js/dom-query/observe"
import { scrollIntoView, scrollToNearest } from "@zag-js/dom-query/scroll"
import { getInteractionModality, setInteractionModality, trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import { createLiveRegion, type LiveRegion } from "@zag-js/dom-query/live-region"
import { getPlacement } from "@zag-js/popper"
import { addOrRemove } from "@zag-js/utils/array"
import { isEqual, mergeWithDefault } from "@zag-js/utils/object"
import { match } from "@zag-js/utils/functions"
import { isBoolean, isPromiseLike } from "@zag-js/utils/guard"
import { collection } from "./combobox.collection"
import * as dom from "./combobox.dom"
import { defaultTranslations } from "./combobox.translations"
import type {
  ComboboxSchema,
  HighlightChangeReason,
  InitialHighlight,
  InputValueChangeReason,
  OpenChangeReason,
  Placement,
  ValueChangeReason,
} from "./combobox.types"
import { CREATE_VALUE, isItemLabel, isPinnedValue } from "./utils/pinned"
import { SELECT_ALL_VALUE } from "./utils/select-all"
import { skipsFocus } from "./utils/touch"

const { and, not, createMachine, choose } = setup<ComboboxSchema>()

function escapeWith(closeActions: string[]): Transition<ComboboxSchema, never>[] {
  return [
    { guard: "isOpenControlled", actions: ["invokeOnClose"] },
    { guard: "canRestoreClearedValue", target: "closed.focused", actions: ["restoreClearedValue", ...closeActions] },
    { target: "closed.focused", actions: ["discardCustomInputValue", ...closeActions] },
  ]
}

/**
 * How long the input and results must stay unchanged before the result count is announced
 */
const RESULTS_ANNOUNCEMENT_DELAY = 1000

const activeDescendantObserver = /* @__PURE__ */ createSharedMutationObserver({
  subtree: true,
  attributeFilter: ["aria-activedescendant"],
})

export const machine = createMachine({
  props({ props }) {
    return {
      loopFocus: true,
      highlightOnHover: true,
      pageSize: 10,
      openOnClick: false,
      defaultValue: [],
      defaultInputValue: "",
      closeOnSelect: !props.multiple,
      allowCustomValue: false,
      modal: false,
      selectionBehavior: props.multiple ? "clear" : "replace",
      openOnKeyPress: true,
      openOnChange: true,
      popupType: "listbox",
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
        placement: "bottom",
        sameWidth: true,
        ...props.positioning,
      },
    }
  },

  initialState({ prop }) {
    const open = prop("inline") || prop("open") || prop("defaultOpen")
    return open ? "open.suggesting" : "closed.idle"
  },

  refs({ context }) {
    return {
      syncedValue: context.get("value"),
      highlightReason: undefined,
      liveRegion: null,
      resultsRegion: null,
      chipRegion: null,
      finalFocusFrame: AnimationFrame.create(),
      highlightFrame: AnimationFrame.create(),
      initialFocusFrame: AnimationFrame.create(),
      reconcileFrame: AnimationFrame.create(),
      chipFocusFrame: AnimationFrame.create(),
      warnFrame: AnimationFrame.create(),
      autoHighlightPending: false,
      initialHighlight: null,
      createController: null,
      clearedValue: null,
      closeRequest: undefined,
      createdLabels: new Map(),
    }
  },

  exit: ["cancelFinalFocus", "cancelHighlightFrame", "cancelAutoHighlight", "cancelFrames", "cancelCreate"],

  effects: ["trackChipRegion", "trackRenderedElements", "trackFormControlState", "warnOnMissingHiddenInputs"],

  context({ prop, bindable, getContext, getEvent, getRefs }) {
    const initialValue = prop("value") ?? prop("defaultValue") ?? []
    const initialSelectedItems = prop("collection").findMany(initialValue)

    return {
      rendered: bindable<{ label: boolean }>(() => ({
        defaultValue: { label: true },
      })),
      layer: bindable<LayerSnapshot | null>(() => ({
        defaultValue: null,
      })),
      fieldsetDisabled: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      currentPlacement: bindable<Placement | undefined>(() => ({
        defaultValue: undefined,
      })),
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        isEqual,
        hash(value) {
          return value.join(",")
        },
        onChange(value) {
          const context = getContext()
          const collection = prop("collection")
          const selectedItemMap = context.get("selectedItemMap")

          const proposed = deriveSelectionState({
            values: value,
            collection,
            selectedItemMap,
          })

          // When controlled, use prop value so cache stays in sync when controller ignores selection
          const effectiveValue = prop("value") ?? value
          const effective =
            effectiveValue === value
              ? proposed
              : deriveSelectionState({
                  values: effectiveValue,
                  collection,
                  selectedItemMap,
                })

          context.set("selectedItemMap", effective.nextSelectedItemMap)

          const event = getEvent()
          const reason = (event.previousEvent || event).src as ValueChangeReason | undefined
          prop("onValueChange")?.({
            value,
            items: proposed.selectedItems,
            reason,
          })
        },
      })),
      highlightedValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultHighlightedValue") || null,
        value: prop("highlightedValue"),
        onChange(value) {
          const item = prop("collection").find(value)
          prop("onHighlightChange")?.({
            highlightedValue: value,
            highlightedItem: item,
            reason: getRefs().get("highlightReason"),
          })
        },
      })),
      inputValue: bindable<string>(() => {
        let inputValue = prop("inputValue") || prop("defaultInputValue")
        const value = prop("value") || prop("defaultValue")

        if (!inputValue.trim() && !prop("multiple")) {
          const valueAsString = prop("collection").stringifyMany(value)
          inputValue = match(prop("selectionBehavior"), {
            replace: valueAsString,
            clear: "",
            preserve: inputValue || valueAsString,
          })
        }

        return {
          defaultValue: inputValue,
          value: prop("inputValue"),
          onChange(value) {
            const event = getEvent()
            const reason = (event.previousEvent || event).src as InputValueChangeReason | undefined
            prop("onInputValueChange")?.({ inputValue: value, reason })
          },
        }
      }),
      // Not a ref: input props can be cached, and a stale one would be written over the text
      composingText: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      highlightedItem: bindable<string | null>(() => {
        const highlightedValue = prop("highlightedValue")
        const highlightedItem = prop("collection").find(highlightedValue)
        return { defaultValue: highlightedItem }
      }),
      createPending: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      createError: bindable<Error | undefined>(() => ({
        defaultValue: undefined,
      })),
      selectedItemMap: bindable<Map<string, CollectionItem>>(() => {
        return {
          defaultValue: createSelectedItemMap({
            selectedItems: initialSelectedItems,
            collection: prop("collection"),
          }),
        }
      }),
    }
  },

  computed: {
    isInputValueEmpty: ({ context }) => context.get("inputValue").length === 0,
    isInteractive: ({ prop, context }) => !(prop("readOnly") || prop("disabled") || context.get("fieldsetDisabled")),
    hasSelectedItems: ({ context }) => context.get("value").length > 0,
    isMaxSelected: ({ context, prop }) => {
      const max = prop("maxSelected")
      return !!prop("multiple") && max != null && context.get("value").length >= max
    },
    selectedItems: ({ context, prop }) =>
      resolveSelectedItems({
        values: context.get("value"),
        collection: prop("collection"),
        selectedItemMap: context.get("selectedItemMap"),
      }),
    valueAsString: (params) => getSelectionText(params),
    isCustomValue: ({ context, computed }) => context.get("inputValue") !== computed("valueAsString"),
    hiddenInputValue: ({ context, computed, prop }) => {
      if (prop("multiple")) return context.get("value").join(",")
      return prop("allowCustomValue") && computed("isCustomValue")
        ? context.get("inputValue")
        : (context.get("value")[0] ?? "")
    },
    // Typed text that no item is labelled with
    createVisible: ({ context, computed, prop }) => {
      if (!prop("onCreate") || !computed("isInteractive")) return false
      if (context.get("createPending")) return true
      if (computed("isMaxSelected")) return false
      const text = context.get("inputValue").trim()
      if (!text || text === computed("valueAsString")) return false
      return !isItemLabel(prop("collection"), text)
    },
  },

  watch({ context, prop, track, action, send }) {
    track([() => context.hash("value")], () => {
      action(["syncSelectionWithValue", "syncInitialHighlight", "syncHiddenInput", "checkHiddenInputs"])
    })
    track([() => context.get("inputValue")], () => {
      action(["syncInputValue", "syncHiddenInput", "announceResults", "cancelCreate"])
    })
    track([() => context.get("highlightedValue")], () => {
      action(["syncHighlightedItem", "announceHighlightedItem"])
    })
    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
    track([() => prop("collection").toString()], () => {
      send({ type: "CHILDREN_CHANGE" })
      action(["syncSelectionWithCollection", "announceResults"])
    })
    track([() => prop("loading")], () => {
      action(["announceResults"])
    })
  },

  on: {
    "SELECTED_ITEMS.SYNC": {
      actions: ["syncSelectionWithValue"],
    },
    "HIGHLIGHTED_VALUE.SET": {
      actions: ["cancelAutoHighlight", "setHighlightedValue"],
    },
    "ITEM.SELECT": {
      actions: ["selectItem"],
    },
    "ITEM.CLEAR": {
      actions: ["clearItem"],
    },
    "CHIP.REMOVE": {
      // Focus last: it sends its own event, which replaces this one
      actions: ["removeChip", "focusChip"],
    },
    "VALUE.SET": {
      actions: ["setValue"],
    },
    "INPUT_VALUE.SET": {
      actions: ["setInputValue"],
    },
    "INPUT.EMPTY": {
      actions: ["clearValueFromInput"],
    },
    "POSITIONING.SET": {
      actions: ["reposition"],
    },
  },

  entry: choose([
    {
      guard: "autoFocus",
      actions: ["setInitialFocus"],
    },
  ]),

  states: {
    closed: {
      tags: ["closed"],
      entry: ["clearInitialHighlight"],
      initial: "idle",
      states: {
        idle: {
          tags: ["idle"],
          entry: ["clearHighlightedValue", "forgetClearedValue", "clearComposingText"],
          on: {
            "CONTROLLED.OPEN": {
              target: "open.interacting",
              actions: ["setInitialFocus"],
            },
            "TRIGGER.CLICK": [
              {
                guard: "isOpenControlled",
                actions: ["setInitialFocus", "highlightInitialItem", "invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["setInitialFocus", "highlightInitialItem", "invokeOnOpen"],
              },
            ],
            "INPUT.CLICK": [
              {
                guard: "isOpenControlled",
                actions: ["highlightInitialItem", "invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["highlightInitialItem", "invokeOnOpen"],
              },
            ],
            "INPUT.FOCUS": {
              target: "focused",
            },
            OPEN: [
              {
                guard: "isOpenControlled",
                actions: ["invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["setInitialFocus", "invokeOnOpen"],
              },
            ],
            "VALUE.CLEAR": [
              {
                guard: "skipFocus",
                actions: ["clearInputValue", "clearSelectedItems"],
              },
              {
                target: "focused",
                actions: ["clearInputValue", "clearSelectedItems", "setInitialFocus"],
              },
            ],
          },
        },

        focused: {
          tags: ["focused"],
          entry: ["clearHighlightedValue", "forgetClearedValue"],
          exit: ["cancelFinalFocus"],
          on: {
            "CONTROLLED.OPEN": [
              {
                guard: "isChangeEvent",
                target: "open.suggesting",
              },
              {
                target: "open.interacting",
              },
            ],
            "INPUT.CHANGE": [
              {
                guard: and("isOpenControlled", "openOnChange"),
                actions: [
                  "setInputValue",
                  "reconcileInputValue",
                  "checkEmptyInput",
                  "invokeOnOpen",
                  "highlightFirstItemIfNeeded",
                ],
              },
              {
                guard: "openOnChange",
                target: "open.suggesting",
                actions: [
                  "setInputValue",
                  "reconcileInputValue",
                  "checkEmptyInput",
                  "invokeOnOpen",
                  "highlightFirstItemIfNeeded",
                ],
              },
              {
                actions: ["setInputValue", "reconcileInputValue", "checkEmptyInput"],
              },
            ],
            "LAYER.INTERACT_OUTSIDE": {
              target: "idle",
            },
            "INPUT.ESCAPE": {
              actions: ["discardCustomInputValue"],
            },
            "INPUT.BLUR": {
              target: "idle",
            },
            "INPUT.CLICK": [
              {
                guard: "isOpenControlled",
                actions: ["highlightInitialItem", "invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["highlightInitialItem", "invokeOnOpen"],
              },
            ],
            "TRIGGER.CLICK": [
              {
                guard: "isOpenControlled",
                actions: ["setInitialFocus", "highlightInitialItem", "invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["setInitialFocus", "highlightInitialItem", "invokeOnOpen"],
              },
            ],
            "INPUT.ARROW_DOWN": [
              {
                guard: "isOpenControlled",
                actions: ["highlightInitialItem", "invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["highlightInitialItem", "invokeOnOpen"],
              },
            ],
            "INPUT.ARROW_UP": [
              {
                guard: "isOpenControlled",
                actions: ["highlightInitialItem", "invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["highlightInitialItem", "invokeOnOpen"],
              },
            ],
            OPEN: [
              {
                guard: "isOpenControlled",
                actions: ["invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["invokeOnOpen"],
              },
            ],
            "VALUE.CLEAR": {
              actions: ["clearInputValue", "clearSelectedItems"],
            },
          },
        },
      },
    },

    open: {
      tags: ["open", "focused"],
      exit: ["cancelHighlightFrame", "cancelCreate"],
      effects: [
        "trackFocusVisible",
        "scrollToHighlightedItem",
        "trackCloseRequest",
        "trackDismissableLayer",
        "trackPlacement",
        "trackLiveRegion",
      ],
      on: {
        // The owner may refuse a close, so the text and value change here and not when it's requested
        "CONTROLLED.CLOSE": [
          {
            guard: and("isEscapeEvent", "canRestoreClearedValue"),
            target: "closed.focused",
            actions: ["restoreClearedValue", "setFinalFocus"],
          },
          {
            guard: "restoreFocus",
            target: "closed.focused",
            actions: ["discardCustomInputValue", "setFinalFocus"],
          },
          {
            target: "closed.idle",
            actions: ["discardCustomInputValue"],
          },
        ],
        "INPUT.ENTER": [
          {
            guard: "isCreateHighlighted",
            actions: ["createItem"],
          },
          // == group 1: text that matches no item ==
          {
            guard: and("isInline", "isCustomValue", not("hasHighlightedItem"), not("allowCustomValue")),
            actions: ["discardCustomInputValue"],
          },
          {
            guard: and("isOpenControlled", "isCustomValue", not("hasHighlightedItem"), not("allowCustomValue")),
            actions: ["invokeOnClose"],
          },
          {
            guard: and("isCustomValue", not("hasHighlightedItem"), not("allowCustomValue")),
            target: "closed.focused",
            actions: ["discardCustomInputValue", "invokeOnClose"],
          },
          // == group 2: the highlighted item ==
          {
            guard: and("isOpenControlled", "closeOnSelect"),
            actions: ["selectHighlightedItem", "invokeOnClose"],
          },
          {
            guard: "closeOnSelect",
            target: "closed.focused",
            actions: ["selectHighlightedItem", "invokeOnClose", "setFinalFocus"],
          },
          {
            actions: ["selectHighlightedItem"],
          },
        ],
        "ITEM.CLICK": [
          {
            guard: "isCreateEvent",
            actions: ["createItem"],
          },
          {
            guard: and("isOpenControlled", "closeOnSelect"),
            actions: ["selectItem", "invokeOnClose"],
          },
          {
            guard: and("closeOnSelect", "skipFocus"),
            target: "closed.idle",
            actions: ["selectItem", "invokeOnClose"],
          },
          {
            guard: "closeOnSelect",
            target: "closed.focused",
            actions: ["selectItem", "invokeOnClose", "setFinalFocus"],
          },
          {
            actions: ["selectItem"],
          },
        ],
        "CREATE.SUCCESS": [
          {
            guard: not("isCurrentCreate"),
          },
          {
            guard: not("hasCreatedValue"),
            actions: ["endCreate"],
          },
          {
            guard: and("isOpenControlled", "closeOnSelect"),
            actions: ["endCreate", "selectCreatedItem", "invokeOnClose"],
          },
          {
            guard: "closeOnSelect",
            target: "closed.focused",
            actions: ["endCreate", "selectCreatedItem", "invokeOnClose", "setFinalFocus"],
          },
          {
            actions: ["endCreate", "selectCreatedItem"],
          },
        ],
        "CREATE.ERROR": {
          guard: "isCurrentCreate",
          actions: ["failCreate"],
        },
        "TRIGGER.CLICK": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            guard: "skipFocus",
            target: "closed.idle",
            actions: ["discardCustomInputValue", "invokeOnClose"],
          },
          {
            target: "closed.focused",
            actions: ["discardCustomInputValue", "invokeOnClose"],
          },
        ],
        "LAYER.INTERACT_OUTSIDE": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "closed.idle",
            actions: ["discardCustomInputValue", "invokeOnClose"],
          },
        ],
        CLOSE: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "closed.focused",
            actions: ["discardCustomInputValue", "invokeOnClose", "setFinalFocus"],
          },
        ],
        "VALUE.CLEAR": [
          {
            guard: "isOpenControlled",
            actions: ["clearInputValue", "clearSelectedItems", "invokeOnClose", "scrollToTop"],
          },
          {
            guard: "skipFocus",
            target: "closed.idle",
            actions: ["clearInputValue", "clearSelectedItems", "invokeOnClose"],
          },
          {
            target: "closed.focused",
            actions: ["clearInputValue", "clearSelectedItems", "invokeOnClose", "setFinalFocus"],
          },
        ],
      },
      initial: "interacting",
      states: {
        interacting: {
          on: {
            CHILDREN_CHANGE: [
              {
                guard: "hasInitialHighlight",
                actions: ["syncInitialHighlight"],
              },
              {
                guard: and("isHighlightedItemRemoved", "hasItemToAutoHighlight", "autoHighlight"),
                actions: ["clearHighlightedValue", "autoHighlightFirstItem"],
              },
              {
                guard: "isHighlightedItemRemoved",
                actions: ["clearHighlightedValue"],
              },
              {
                actions: ["scrollToHighlightedItem"],
              },
            ],
            "INPUT.HOME": {
              actions: ["highlightFirstItem"],
            },
            "INPUT.END": {
              actions: ["highlightLastItem"],
            },
            "INPUT.PAGE_DOWN": {
              actions: ["highlightNextPage"],
            },
            "INPUT.PAGE_UP": {
              actions: ["highlightPrevPage"],
            },
            "INPUT.ARROW_DOWN": {
              actions: ["highlightNextItem"],
            },
            "INPUT.ARROW_UP": {
              actions: ["highlightPrevItem"],
            },
            "INPUT.CHANGE": {
              target: "suggesting",
              actions: [
                "clearInitialHighlight",
                "clearHighlightedValue",
                "setInputValue",
                "reconcileInputValue",
                "checkEmptyInput",
                "scrollToTop",
              ],
            },
            "ITEM.POINTER_MOVE": {
              actions: ["highlightItem"],
            },
            "ITEM.POINTER_LEAVE": {
              actions: ["unhighlightItem"],
            },
            "LAYER.ESCAPE": escapeWith(["invokeOnClose", "setFinalFocus"]),
          },
        },

        suggesting: {
          exit: ["cancelResultsAnnouncement"],
          on: {
            CHILDREN_CHANGE: [
              {
                guard: "hasInitialHighlight",
                actions: ["syncInitialHighlight"],
              },
              {
                guard: and("isHighlightedItemRemoved", "hasItemToAutoHighlight", "autoHighlight"),
                actions: ["clearHighlightedValue", "autoHighlightFirstItem"],
              },
              {
                guard: "isHighlightedItemRemoved",
                actions: ["clearHighlightedValue"],
              },
              {
                guard: "autoHighlight",
                actions: ["autoHighlightFirstItem"],
              },
            ],
            "INPUT.ARROW_DOWN": {
              target: "interacting",
              actions: ["highlightNextItem"],
            },
            "INPUT.ARROW_UP": {
              target: "interacting",
              actions: ["highlightPrevItem"],
            },
            "INPUT.HOME": {
              target: "interacting",
              actions: ["highlightFirstItem"],
            },
            "INPUT.END": {
              target: "interacting",
              actions: ["highlightLastItem"],
            },
            "INPUT.PAGE_DOWN": {
              target: "interacting",
              actions: ["highlightNextPage"],
            },
            "INPUT.PAGE_UP": {
              target: "interacting",
              actions: ["highlightPrevPage"],
            },
            "INPUT.CHANGE": {
              actions: [
                "clearInitialHighlight",
                "setInputValue",
                "reconcileInputValue",
                "checkEmptyInput",
                "scrollToTop",
              ],
            },
            "LAYER.ESCAPE": escapeWith(["invokeOnClose"]),
            "ITEM.POINTER_MOVE": {
              target: "interacting",
              actions: ["highlightItem"],
            },
            "ITEM.POINTER_LEAVE": {
              actions: ["unhighlightItem"],
            },
          },
        },
      },
    },
  },

  implementations: {
    guards: {
      isInputValueEmpty: ({ computed }) => computed("isInputValueEmpty"),
      autoHighlight: ({ prop }) => !!prop("autoHighlight"),
      isCustomValue: ({ computed }) => computed("isCustomValue"),
      // Not once another value is chosen
      canRestoreClearedValue: ({ context, refs }) =>
        refs.get("clearedValue") != null && context.get("value").length === 0,
      allowCustomValue: ({ prop }) => !!prop("allowCustomValue"),
      hasHighlightedItem: ({ context }) => context.get("highlightedValue") != null,
      closeOnSelect: ({ prop }) => !!prop("closeOnSelect"),
      isInline: ({ prop }) => !!prop("inline"),
      isOpenControlled: ({ prop }) => prop("open") != null || !!prop("inline"),
      openOnChange: ({ prop, context }) => {
        const openOnChange = prop("openOnChange")
        if (isBoolean(openOnChange)) return openOnChange
        return !!openOnChange?.({ inputValue: context.get("inputValue") })
      },
      skipFocus: ({ event }) => skipsFocus(event),
      restoreFocus: ({ event }) => {
        if (skipsFocus(event)) return false
        const restoreFocus = event.restoreFocus ?? event.previousEvent?.restoreFocus
        return restoreFocus == null ? true : !!restoreFocus
      },
      isEscapeEvent: ({ event }) => event.previousEvent?.type === "LAYER.ESCAPE",
      isChangeEvent: ({ event }) => event.previousEvent?.type === "INPUT.CHANGE",
      autoFocus: ({ prop }) => !!prop("autoFocus"),
      isHighlightedItemRemoved: (params) => !navigate(params).has(params.context.get("highlightedValue")),
      hasItemToAutoHighlight: (params) => getAutoHighlightValue(params) != null,
      hasInitialHighlight: ({ refs }) => refs.get("initialHighlight") != null,
      isCreateHighlighted: ({ context }) => context.get("highlightedValue") === CREATE_VALUE,
      isCreateEvent: ({ event }) => event.value === CREATE_VALUE,
      // A cancelled create's result is dropped
      isCurrentCreate: ({ refs, event }) => event.controller === refs.get("createController"),
      hasCreatedValue: ({ event }) => event.value != null,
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

      trackRenderedElements({ context, scope }) {
        return trackRenderedParts({
          getContainerEl: () => dom.getRootEl(scope),
          getRootNode: () => scope.getRootNode(),
          parts: { label: () => dom.getLabelEl(scope) },
          onChange: (rendered) => context.set("rendered", rendered),
        })
      },

      trackFocusVisible({ scope }) {
        return trackFocusVisible({ root: scope.getRootNode?.() })
      },
      trackDismissableLayer({ send, prop, scope, context, watchEffect }) {
        if (prop("inline")) return
        const contentEl = () => dom.getContentEl(scope)
        // the input, triggers and chips are part of the combobox, so they're never outside
        const controlEls = [
          () => dom.getInputEl(scope),
          () => dom.getTriggerEl(scope),
          () => dom.getClearTriggerEl(scope),
          () => dom.getChipGroupEl(scope),
        ]
        return watchEffect([() => prop("modal")], () => {
          const modal = prop("modal")
          const unlockScroll = modal ? lockScroll(scope.getDoc()) : undefined
          const stopDismissable = trackDismissableElement(contentEl, {
            type: "listbox",
            onLayerChange(layer) {
              context.set("layer", layer)
            },
            defer: true,
            getRootNode: scope.getRootNode,
            pointerBlocking: modal,
            exclude: () => controlEls.map((getEl) => getEl()),
            // and stay clickable while a modal list blocks the page
            persistentElements: modal ? controlEls : undefined,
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
          return (reason: TeardownReason) => {
            stopDismissable(reason)
            unlockScroll?.()
          }
        })
      },
      // Chips can be removed while the list is closed, so their region lives as long as the combobox
      warnOnMissingHiddenInputs({ context, prop, scope }) {
        const frame = AnimationFrame.create()
        frame.request(() => {
          dom.warnOnMissingHiddenInputs(scope, prop("name"), context.get("value"), !!prop("multiple"))
        }, scope.getWin())
        return () => frame.cancel()
      },
      trackFormControlState({ context, scope, send }) {
        return trackFormControl(dom.getHiddenInputEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            send({ type: "VALUE.SET", value: context.initial("value"), src: "form-reset" })
          },
        })
      },
      trackChipRegion({ refs, scope }) {
        const chipRegion = createLiveRegion({ level: "polite", document: scope.getDoc() })
        refs.set("chipRegion", chipRegion)
        return () => {
          chipRegion.destroy()
          refs.set("chipRegion", null)
        }
      },
      trackLiveRegion({ refs, scope }) {
        const root = () => dom.getRootEl(scope)
        const liveRegion = createLiveRegion({
          level: "assertive",
          document: scope.getDoc(),
          root,
        })
        const resultsRegion = createLiveRegion({
          level: "polite",
          document: scope.getDoc(),
          root,
        })
        refs.set("liveRegion", liveRegion)
        refs.set("resultsRegion", resultsRegion)
        return () => {
          liveRegion.destroy()
          resultsRegion.destroy()
          refs.set("liveRegion", null)
          refs.set("resultsRegion", null)
        }
      },
      trackPlacement({ context, prop, scope }) {
        if (prop("inline")) return
        const anchorEl = () => dom.getControlEl(scope) || dom.getTriggerEl(scope)
        const positionerEl = () => dom.getPositionerEl(scope)

        context.set("currentPlacement", prop("positioning").placement)
        return getPlacement(anchorEl, positionerEl, {
          ...prop("positioning"),
          defer: true,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },
      scrollToHighlightedItem({ context, prop, scope }) {
        let cleanups: VoidFunction[] = []

        const exec = (immediate: boolean) => {
          // don't scroll into view if we're using the pointer (or null when focus-trap autofocuses)
          const modality = getInteractionModality()
          if (modality === "pointer") return

          const highlightedValue = context.get("highlightedValue")
          if (!highlightedValue) return

          const listEl = dom.getListEl(scope)

          // Pinned options aren't virtualized rows, so they scroll like any element
          const scrollToIndexFn = prop("scrollToIndexFn")
          if (scrollToIndexFn && !isPinnedValue(highlightedValue)) {
            const highlightedIndex = prop("collection").indexOf(highlightedValue)
            scrollToIndexFn({
              index: highlightedIndex,
              immediate,
              getElement: () => dom.getItemEl(scope, highlightedValue),
            })
            return
          }

          const itemEl = dom.getItemEl(scope, highlightedValue)
          const raf_cleanup = raf(() => {
            if (immediate) scrollIntoView(itemEl, { rootEl: listEl, block: "center" })
            else scrollToNearest(itemEl, { rootEl: listEl })
          }, scope.getWin())
          cleanups.push(raf_cleanup)
        }

        // Reset on open, not close, where it would show during an exit animation
        const rafCleanup = raf(() => {
          scrollListToTop({ prop, scope })
          setInteractionModality("virtual")
          exec(true)
        }, scope.getWin())
        cleanups.push(rafCleanup)

        // the input may mount after the machine starts (inline combobox in a dialog)
        cleanups.push(
          activeDescendantObserver.observe(scope.getRootNode(), (records) => {
            const inputEl = dom.getInputEl(scope)
            if (records.some((record) => record.target === inputEl)) exec(false)
          }),
        )

        return () => {
          cleanups.forEach((cleanup) => cleanup())
        }
      },
    },

    actions: {
      reposition({ context, prop, scope, event }) {
        const controlEl = () => dom.getControlEl(scope)
        const positionerEl = () => dom.getPositionerEl(scope)
        getPlacement(controlEl, positionerEl, {
          ...prop("positioning"),
          ...event.options,
          defer: true,
          listeners: false,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },
      setHighlightedValue(params) {
        setHighlight(params, params.event.value ?? null, "script")
      },
      highlightItem(params) {
        setHighlight(params, params.event.value ?? null, "pointer")
      },
      unhighlightItem(params) {
        setHighlight(params, null, "pointer")
      },
      clearHighlightedValue({ context }) {
        context.set("highlightedValue", null)
      },
      selectHighlightedItem(params) {
        const { context, event, prop, refs } = params
        refs.set("initialHighlight", null)
        const collection = prop("collection")

        const highlightedValue = context.get("highlightedValue")
        if (isPinnedValue(highlightedValue)) {
          choosePinned(params, highlightedValue!)
          return
        }

        // check if item is valid
        if (!highlightedValue || !collection.has(highlightedValue)) return

        // select item
        const nextValue = prop("multiple") ? addOrRemove(context.get("value"), highlightedValue) : [highlightedValue]
        if (blockOverMax(params, nextValue)) return
        prop("onSelect")?.({
          value: nextValue,
          itemValue: highlightedValue,
          modifiers: getModifierKeys(event.modifiers),
        })
        context.set("value", nextValue)

        // set input value
        const inputValue = match(prop("selectionBehavior"), {
          replace: collection.stringifyMany(nextValue),
          clear: "",
          preserve: context.get("inputValue"),
        })
        context.set("inputValue", inputValue)
      },
      scrollToHighlightedItem({ context, prop, scope }) {
        nextTick(() => {
          const highlightedValue = context.get("highlightedValue")
          if (highlightedValue == null) return

          const itemEl = dom.getItemEl(scope, highlightedValue)
          const listEl = dom.getListEl(scope)

          const scrollToIndexFn = prop("scrollToIndexFn")
          if (scrollToIndexFn && !isPinnedValue(highlightedValue)) {
            const highlightedIndex = prop("collection").indexOf(highlightedValue)
            scrollToIndexFn({
              index: highlightedIndex,
              immediate: true,
              getElement: () => dom.getItemEl(scope, highlightedValue),
            })
            return
          }

          scrollToNearest(itemEl, { rootEl: listEl })
        }, scope.getWin())
      },
      selectItem(params) {
        const { context, event, flush, prop, refs } = params
        if (event.value == null) return
        refs.set("initialHighlight", null)
        if (isPinnedValue(event.value)) {
          flush(() => choosePinned(params, event.value))
          return
        }
        flush(() => {
          const nextValue = prop("multiple") ? addOrRemove(context.get("value"), event.value) : [event.value]
          if (blockOverMax(params, nextValue)) return
          prop("onSelect")?.({
            value: nextValue,
            itemValue: event.value,
            modifiers: getModifierKeys(event.modifiers),
          })
          context.set("value", nextValue)

          // set input value
          const inputValue = match(prop("selectionBehavior"), {
            replace: prop("collection").stringifyMany(nextValue),
            clear: "",
            preserve: context.get("inputValue"),
          })
          context.set("inputValue", inputValue)
          syncRefusedValue(params, nextValue)
        })
      },
      removeChip({ context, prop, refs, event }) {
        const item = context.get("selectedItemMap").get(event.value)
        const label = (item && prop("collection").stringifyItem(item)) || event.value
        context.set(
          "value",
          context.get("value").filter((v) => v !== event.value),
        )
        const translations = mergeWithDefault(defaultTranslations, prop("translations"))
        announce(refs.get("chipRegion"), translations.chipRemoved(label))
      },
      // Focuses the chip beside the removed one, or the input. Right away, so the next key lands there
      focusChip({ refs, scope, event }) {
        const focus = () => {
          const chipEl = event.focusValue != null ? dom.getChipEl(scope, event.focusValue) : null
          ;(chipEl ?? dom.getInputEl(scope))?.focus({ preventScroll: true })
        }
        focus()
        // Removing the chip can re-render the focused one and drop its focus
        refs.get("chipFocusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (!activeEl || activeEl === scope.getDoc().body) focus()
        }, scope.getWin())
      },
      clearItem(params) {
        const { context, event, flush, prop, refs } = params
        if (event.value == null) return
        refs.set("initialHighlight", null)
        flush(() => {
          const nextValue = context.get("value").filter((v) => v !== event.value)
          context.set("value", nextValue)

          // set input value
          const inputValue = match(prop("selectionBehavior"), {
            replace: prop("collection").stringifyMany(nextValue),
            clear: "",
            preserve: context.get("inputValue"),
          })
          context.set("inputValue", inputValue)
          syncRefusedValue(params, nextValue)
        })
      },
      setInitialFocus({ scope, refs, event }) {
        if (skipsFocus(event)) return
        // The input is already there, and the next key must reach it
        if (event.type === "VALUE.CLEAR") return dom.focusInputEl(scope)
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope), dom.getContentEl(scope)]
        refs.get("initialFocusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl === dom.getInputEl(scope)) return
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.focusInputEl(scope)
        }, scope.getWin())
      },
      setFinalFocus({ scope, refs, event }) {
        if (event.type === "VALUE.CLEAR") return focusInputOrTrigger(scope)
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope), dom.getContentEl(scope)]
        refs.get("finalFocusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          focusInputOrTrigger(scope)
        }, scope.getWin())
      },
      cancelFinalFocus({ refs }) {
        refs.get("finalFocusFrame").cancel()
      },
      checkHiddenInputs({ context, prop, scope, refs }) {
        refs.get("warnFrame").request(() => {
          dom.warnOnMissingHiddenInputs(scope, prop("name"), context.get("value"), !!prop("multiple"))
        }, scope.getWin())
      },
      cancelFrames({ refs }) {
        refs.get("warnFrame").cancel()
        refs.get("initialFocusFrame").cancel()
        refs.get("reconcileFrame").cancel()
        refs.get("chipFocusFrame").cancel()
      },
      cancelHighlightFrame({ refs }) {
        refs.get("highlightFrame").cancel()
      },
      // Written to the DOM so a form submitted by the same Enter key sees the new value
      syncHiddenInput({ scope, computed }) {
        dom.setHiddenInputValue(scope, computed("hiddenInputValue"))
      },
      syncInputValue({ context, scope, event }) {
        context.set("composingText", null)
        const inputEl = dom.getInputEl(scope)

        if (!inputEl) return
        inputEl.value = context.get("inputValue")
        // Checked now as well: typing also refreshes the list, which can be the current event by then
        if (event.type === "INPUT.CHANGE") return

        queueMicrotask(() => {
          if (event.current().type === "INPUT.CHANGE") return
          setCaretToEnd(inputEl)
        })
      },
      setInputValue({ context, event }) {
        context.set("composingText", event.composing ? event.value : null)
        if (event.composing) return
        context.set("inputValue", event.value)
      },
      reconcileInputValue({ context, scope, refs, event }) {
        // Newer text wins over a refused value waiting to be restored
        refs.get("reconcileFrame").cancel()
        if (event.composing) return
        // Not a frame: the owner has answered by now, and the next key must land on the kept text
        queueMicrotask(() => {
          const value = context.get("inputValue")
          if (value === event.value) return
          dom.syncInputValue(scope, value, event.selection)
        })
      },
      clearComposingText({ context }) {
        context.set("composingText", null)
      },
      clearInputValue({ context }) {
        context.set("inputValue", "")
      },
      checkEmptyInput({ context, prop, event, send }) {
        if (event.composing || event.value !== "") return
        if (prop("multiple") || prop("selectionBehavior") !== "replace") return
        if (!context.get("value").length) return
        send({ type: "INPUT.EMPTY", src: "input-clear" })
      },
      clearValueFromInput({ context, refs, computed }) {
        const value = context.get("value")
        const map = context.get("selectedItemMap")
        const items = value.flatMap((v) => (map.has(v) ? [[v, map.get(v)!] as const] : []))
        refs.set("clearedValue", { value, label: computed("valueAsString"), items })
        context.set("value", [])
      },
      restoreClearedValue({ context, refs }) {
        const cleared = refs.get("clearedValue")
        if (!cleared) return
        refs.set("clearedValue", null)
        context.set("selectedItemMap", new Map([...context.get("selectedItemMap"), ...cleared.items]))
        context.set("value", cleared.value)
        context.set("inputValue", cleared.label)
      },
      forgetClearedValue({ refs }) {
        refs.set("clearedValue", null)
      },
      // Replaces text that isn't the value's label
      discardCustomInputValue({ context, prop, computed }) {
        if (!computed("isCustomValue") || prop("allowCustomValue")) return
        const inputValue = match(prop("selectionBehavior"), {
          replace: computed("hasSelectedItems") ? computed("valueAsString") : "",
          clear: "",
          preserve: context.get("inputValue"),
        })
        context.set("inputValue", inputValue)
      },
      setValue(params) {
        const { context, flush, event, prop } = params
        flush(() => {
          context.set("value", event.value)

          // set input value
          const inputValue = match(prop("selectionBehavior"), {
            replace: prop("collection").stringifyMany(event.value),
            clear: "",
            preserve: context.get("inputValue"),
          })
          context.set("inputValue", inputValue)
          syncRefusedValue(params, event.value)
        })
      },
      clearSelectedItems(params) {
        const { context, flush, prop } = params
        flush(() => {
          context.set("value", [])

          // set input value
          const inputValue = match(prop("selectionBehavior"), {
            replace: prop("collection").stringifyMany([]),
            clear: "",
            preserve: context.get("inputValue"),
          })
          context.set("inputValue", inputValue)
          syncRefusedValue(params, [])
        })
      },
      scrollToTop({ prop, scope }) {
        scrollListToTop({ prop, scope })
      },
      invokeOnOpen({ prop, event, context }) {
        if (prop("inline")) return
        const reason = getOpenChangeReason(event)
        prop("onOpenChange")?.({
          open: true,
          reason,
          value: context.get("value"),
        })
      },
      invokeOnClose({ prop, event, context, refs }) {
        if (prop("inline")) return
        refs.set("closeRequest", event)
        const reason = getOpenChangeReason(event)
        prop("onOpenChange")?.({
          open: false,
          reason,
          value: context.get("value"),
        })
      },
      highlightFirstItem(params) {
        const { scope, refs } = params
        const fn = () => {
          const value = navigate(params).first
          if (value) setHighlight(params, value, "keyboard")
        }
        // wait a frame if the options are not mounted yet
        if (dom.getItemContainerEl(scope)) queueMicrotask(fn)
        else refs.get("highlightFrame").request(fn, scope.getWin())
      },
      // runs after the collection changes; an explicit highlight before it runs cancels it
      autoHighlightFirstItem(params) {
        const { context, scope, refs } = params
        refs.set("autoHighlightPending", true)
        const fn = () => {
          if (!refs.get("autoHighlightPending")) return
          refs.set("autoHighlightPending", false)
          const value = getAutoHighlightValue(params)
          if (value) context.set("highlightedValue", value)
        }
        if (dom.getItemContainerEl(scope)) queueMicrotask(fn)
        else refs.get("highlightFrame").request(fn, scope.getWin())
      },
      cancelAutoHighlight({ refs }) {
        refs.set("autoHighlightPending", false)
      },
      highlightFirstItemIfNeeded({ prop, action }) {
        if (!prop("autoHighlight")) return
        action(["autoHighlightFirstItem"])
      },
      highlightLastItem(params) {
        const { scope, refs } = params
        const fn = () => {
          const value = navigate(params).last
          if (value) setHighlight(params, value, "keyboard")
        }
        // wait a frame if the options are not mounted yet
        if (dom.getItemContainerEl(scope)) queueMicrotask(fn)
        else refs.get("highlightFrame").request(fn, scope.getWin())
      },
      highlightNextItem(params) {
        const { context, prop } = params
        const value = navigate(params).next(context.get("highlightedValue"), !!prop("loopFocus"))
        if (value) setHighlight(params, value, "keyboard")
      },
      highlightPrevItem(params) {
        const { context, prop } = params
        const value = navigate(params).prev(context.get("highlightedValue"), !!prop("loopFocus"))
        if (value) setHighlight(params, value, "keyboard")
      },
      highlightNextPage(params) {
        const { context, prop } = params
        const collection = prop("collection")
        const highlightedValue = context.get("highlightedValue")
        const value = collection.has(highlightedValue)
          ? (collection.getNextValue(highlightedValue, prop("pageSize"), true) ?? collection.lastValue)
          : collection.firstValue
        if (value) setHighlight(params, value, "keyboard")
      },
      highlightPrevPage(params) {
        const { context, prop } = params
        const collection = prop("collection")
        const highlightedValue = context.get("highlightedValue")
        const value = collection.has(highlightedValue)
          ? (collection.getPreviousValue(highlightedValue, prop("pageSize"), true) ?? collection.firstValue)
          : collection.lastValue
        if (value) setHighlight(params, value, "keyboard")
      },
      highlightInitialItem(params) {
        applyInitialHighlight(params, params.event.highlight)
      },
      // Re-applied when the value or the items change, until the user takes over
      syncInitialHighlight(params) {
        const rule = params.refs.get("initialHighlight")
        if (rule) applyInitialHighlight(params, rule)
      },
      clearInitialHighlight({ refs }) {
        refs.set("initialHighlight", null)
      },
      syncSelectionWithValue(params) {
        const { context, refs } = params
        const previousValue = refs.get("syncedValue")
        const value = context.get("value")
        refs.set("syncedValue", value)
        // Removing a chip keeps the text being typed
        const hasNewValue = value.some((v) => !previousValue.includes(v))
        queueMicrotask(() => syncSelection(params, { clearText: hasNewValue }))
      },
      createItem({ context, prop, refs, send, event }) {
        if (context.get("createPending")) return
        const inputValue = context.get("inputValue").trim()
        const controller = new AbortController()
        refs.set("createController", controller)
        context.set("createError", undefined)

        const result = prop("onCreate")?.({
          inputValue,
          signal: controller.signal,
        })
        const modifiers = getModifierKeys(event.modifiers)
        const resolve = (value: string | void) =>
          send({
            type: "CREATE.SUCCESS",
            value,
            inputValue,
            controller,
            modifiers,
            src: "item-select",
          })
        if (!isPromiseLike(result)) return resolve(result)

        context.set("createPending", true)
        const translations = mergeWithDefault(defaultTranslations, prop("translations"))
        announce(refs.get("resultsRegion"), translations.creatingItem(inputValue))
        result.then(resolve, (reason: unknown) => {
          const error = reason instanceof Error ? reason : new Error(String(reason))
          send({ type: "CREATE.ERROR", error, inputValue, controller })
        })
      },
      cancelCreate({ context, refs }) {
        refs.get("createController")?.abort()
        refs.set("createController", null)
        context.set("createPending", false)
        context.set("createError", undefined)
      },
      endCreate({ context, refs }) {
        refs.set("createController", null)
        context.set("createPending", false)
      },
      failCreate({ context, prop, refs, event }) {
        refs.set("createController", null)
        context.set("createPending", false)
        context.set("createError", event.error)
        const translations = mergeWithDefault(defaultTranslations, prop("translations"))
        announce(
          refs.get("liveRegion"),
          translations.createItemFailed({
            inputValue: event.inputValue,
            error: event.error,
          }),
        )
      },
      selectCreatedItem(params) {
        const { context, prop, event, refs } = params
        const created = event.value as string | undefined
        if (created == null) return
        const value = context.get("value")
        const multiple = prop("multiple")
        const nextValue = multiple ? (value.includes(created) ? value : [...value, created]) : [created]
        if (blockOverMax(params, nextValue)) return
        prop("onSelect")?.({
          value: nextValue,
          itemValue: created,
          modifiers: event.modifiers,
        })
        const text = event.inputValue as string
        refs.get("createdLabels").set(created, text)
        context.set("value", nextValue)
        const replace = getSelectionText(params, nextValue)
        context.set("inputValue", match(prop("selectionBehavior"), { replace, clear: "", preserve: text }))
      },
      // For values selected before their item reached the collection
      syncSelectionWithCollection(params) {
        const { context, prop } = params
        const collection = prop("collection")
        const selectedItemMap = context.get("selectedItemMap")
        const resolved = context.get("value").some((value) => !selectedItemMap.has(value) && collection.has(value))
        if (resolved) queueMicrotask(() => syncSelection(params, { clearText: false }))
      },
      syncHighlightedItem({ context, prop }) {
        const item = prop("collection").find(context.get("highlightedValue"))
        context.set("highlightedItem", item)
      },
      announceHighlightedItem({ context, prop, refs, scope }) {
        if (!isApple()) return
        const value = context.get("highlightedValue")
        const optionText = isPinnedValue(value)
          ? dom.getItemEl(scope, value)?.textContent?.trim()
          : value
            ? prop("collection").stringifyItem(prop("collection").find(value))
            : null
        // nothing is highlighted anymore (the results emptied, say), so drop the
        // last announcement rather than leave it describing an item that is gone
        if (!optionText) {
          refs.get("liveRegion")?.clear()
          return
        }
        const isSelected = value ? context.get("value").includes(value) : false
        const translations = mergeWithDefault(defaultTranslations, prop("translations"))
        const message = translations.highlightedItem({
          label: optionText,
          selected: isSelected,
        })
        if (message) refs.get("liveRegion")?.announce(message)
      },
      announceResults({ refs, prop }) {
        refs.get("resultsRegion")?.announce(getResultsMessage(prop), RESULTS_ANNOUNCEMENT_DELAY)
      },
      cancelResultsAnnouncement({ refs }) {
        refs.get("resultsRegion")?.cancel()
      },
      toggleVisibility({ event, send, prop, refs }) {
        if (prop("open")) {
          send({ type: "CONTROLLED.OPEN", previousEvent: event })
          return
        }
        // Not the last event: results can arrive before the owner closes the list
        send({ type: "CONTROLLED.CLOSE", previousEvent: refs.get("closeRequest") })
      },
    },
  },
})

interface SyncSelectionOptions {
  /** Whether `selectionBehavior: "clear"` empties the text */
  clearText: boolean
}

/** Caches the items of the selected values and updates the text to match */
/** The selected labels as text. A created item keeps the text it was created from until it's in the collection */
function getSelectionText(
  { context, prop, refs }: Pick<Params<ComboboxSchema>, "context" | "prop" | "refs">,
  value = context.get("value"),
) {
  const collection = prop("collection")
  const selectedItemMap = context.get("selectedItemMap")
  const labels = value.map((v) => {
    const item = collection.find(v) ?? selectedItemMap.get(v)
    if (item != null) return collection.stringifyItem(item)
    return refs.get("createdLabels").get(v)
  })
  return labels.filter((label) => label != null).join(", ")
}

function syncSelection(params: Params<ComboboxSchema>, { clearText }: SyncSelectionOptions) {
  const { context, prop } = params
  const collection = prop("collection")
  const value = context.get("value")
  const next = deriveSelectionState({
    values: value,
    collection,
    selectedItemMap: context.get("selectedItemMap"),
  })
  context.set("selectedItemMap", next.nextSelectedItemMap)

  const inputValue = context.get("inputValue")
  context.set(
    "inputValue",
    match(prop("selectionBehavior"), {
      replace: getSelectionText(params),
      clear: clearText ? "" : inputValue,
      preserve: inputValue,
    }),
  )
}

type NavigateParams = Pick<Params<ComboboxSchema>, "prop" | "scope" | "computed">

/** Keyboard order: select-all (when rendered), the items, then create (when shown) */
function navigate({ prop, scope, computed }: NavigateParams, { selectAll = true } = {}) {
  const hasSelectAll = selectAll && prop("multiple") && dom.isShown(dom.getSelectAllEl(scope))
  return createListNavigation(prop("collection"), {
    before: hasSelectAll ? [SELECT_ALL_VALUE] : [],
    after: computed("createVisible") ? [CREATE_VALUE] : [],
  })
}

/** The first match, or create when nothing matches; never select-all */
function getAutoHighlightValue(params: NavigateParams) {
  return navigate(params, { selectAll: false }).first
}

/** Chooses the select-all option. The create option goes through `createItem`. */
function choosePinned(params: Pick<Params<ComboboxSchema>, "context" | "prop" | "refs">, pinned: string) {
  const { context, prop } = params
  if (pinned !== SELECT_ALL_VALUE) return
  const collection = prop("collection")
  const nextValue = toggleSelectAll(collection, context.get("value"))
  if (blockOverMax(params, nextValue)) return
  context.set("value", nextValue)
  context.set(
    "inputValue",
    match(prop("selectionBehavior"), {
      replace: collection.stringifyMany(nextValue),
      clear: "",
      preserve: context.get("inputValue"),
    }),
  )
}

function getOpenChangeReason(event: ComboboxSchema["event"]): OpenChangeReason | undefined {
  return (event.previousEvent || event).src
}

function getResultsMessage(prop: Params<ComboboxSchema>["prop"]) {
  const translations = mergeWithDefault(defaultTranslations, prop("translations"))
  if (prop("loading")) return translations.loading
  const count = prop("collection").size
  return count === 0 ? translations.noResults : translations.resultsCount(count)
}

/** Rejects a selection that adds past `maxSelected`, and says why */
function blockOverMax(
  { context, prop, refs }: Pick<Params<ComboboxSchema>, "context" | "prop" | "refs">,
  next: string[],
) {
  const max = prop("maxSelected")
  if (!prop("multiple") || !exceedsMaxSelected(context.get("value"), next, max)) return false
  const translations = mergeWithDefault(defaultTranslations, prop("translations"))
  announce(refs.get("liveRegion"), translations.maxSelectedReached(max!))
  return true
}

/** The first selected item that isn't disabled, or the item `rule` names when there is none */
function getInitialHighlight(params: Params<ComboboxSchema>, rule: InitialHighlight) {
  const { context, prop } = params
  const value = prop("collection").getFirstEnabledValue(context.get("value"))
  if (value != null || rule === "selected") return value
  return navigate(params)[rule]
}

/** Highlights the item `rule` picks and keeps `rule` until the user moves the highlight, types, selects or closes */
function applyInitialHighlight(params: Params<ComboboxSchema>, rule: InitialHighlight) {
  params.refs.set("initialHighlight", rule)
  const value = getInitialHighlight(params, rule)
  if (value != null) params.context.set("highlightedValue", value)
}

/** Moves the highlight and records why, for `onHighlightChange` */
function setHighlight(
  { context, refs }: Pick<Params<ComboboxSchema>, "context" | "refs">,
  value: string | null,
  reason: HighlightChangeReason,
) {
  refs.set("initialHighlight", null)
  refs.set("highlightReason", reason)
  context.set("highlightedValue", value)
  refs.set("highlightReason", undefined)
}

function announce(region: LiveRegion | null, message: string) {
  if (message) region?.announce(message)
}

function scrollListToTop({ prop, scope }: Pick<Params<ComboboxSchema>, "prop" | "scope">) {
  const scrollToIndexFn = prop("scrollToIndexFn")
  if (scrollToIndexFn) {
    const firstValue = prop("collection").firstValue
    scrollToIndexFn({ index: 0, immediate: true, getElement: () => dom.getItemEl(scope, firstValue) })
  } else {
    const listEl = dom.getListEl(scope)
    if (listEl) listEl.scrollTop = 0
  }
}

function focusInputOrTrigger(scope: Scope) {
  const triggerEl = dom.getTriggerEl(scope)
  if (triggerEl?.dataset.focusable == null) {
    dom.focusInputEl(scope)
  } else {
    dom.focusTriggerEl(scope)
  }
}

/** A controlled value can refuse the change: put the text back to what the owner kept */
function syncRefusedValue({ context, computed, prop, refs, scope }: Params<ComboboxSchema>, nextValue: string[]) {
  if (prop("selectionBehavior") !== "replace") return
  refs.get("reconcileFrame").request(() => {
    const value = context.get("value")
    if (isEqual(value, nextValue)) return
    context.set("inputValue", computed("valueAsString"))
  }, scope.getWin())
}
