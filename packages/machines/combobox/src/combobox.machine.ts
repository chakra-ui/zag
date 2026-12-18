import {
  createSelectedItemMap,
  deriveSelectionState,
  resolveSelectedItems,
  type CollectionItem,
} from "@zag-js/collection"
import { setup, type Params } from "@zag-js/core"
import { trackDismissableElement } from "@zag-js/dismissable"
import {
  AnimationFrame,
  clickIfLink,
  getModifierKeys,
  isApple,
  nextTick,
  observeAttributes,
  raf,
  scrollToNearest,
  setCaretToEnd,
  trackRenderedParts,
} from "@zag-js/dom-query"
import { getInteractionModality, setInteractionModality, trackFocusVisible } from "@zag-js/focus-visible"
import { createLiveRegion } from "@zag-js/live-region"
import { getPlacement } from "@zag-js/popper"
import { addOrRemove, isBoolean, isEqual, match, mergeWithDefault, remove } from "@zag-js/utils"
import { collection } from "./combobox.collection"
import * as dom from "./combobox.dom"
import { defaultTranslations } from "./combobox.translations"
import type { ComboboxSchema, InputValueChangeReason, OpenChangeReason, Placement } from "./combobox.types"

const { guards, createMachine, choose } = setup<ComboboxSchema>()

const { and, not } = guards

/**
 * How long the input and results must stay unchanged before the result count is announced
 */
const RESULTS_ANNOUNCEMENT_DELAY = 1000

export const machine = createMachine({
  props({ props }) {
    return {
      loopFocus: true,
      openOnClick: false,
      defaultValue: [],
      defaultInputValue: "",
      closeOnSelect: !props.multiple,
      allowCustomValue: false,
      alwaysSubmitOnEnter: false,
      inputBehavior: "none",
      selectionBehavior: props.multiple ? "clear" : "replace",
      openOnKeyPress: true,
      openOnChange: true,
      composite: true,
      navigate(details) {
        clickIfLink(details.node, details.modifiers)
      },
      collection: collection.empty(),
      ...props,
      positioning: {
        placement: "bottom",
        sameWidth: true,
        ...props.positioning,
      },
    }
  },

  initialState({ prop }) {
    const open = prop("open") || prop("defaultOpen")
    return open ? "open.suggesting" : "closed.idle"
  },

  refs() {
    return {
      liveRegion: null,
      resultsRegion: null,
      initialFocusFrame: AnimationFrame.create(),
      finalFocusFrame: AnimationFrame.create(),
      highlightFrame: AnimationFrame.create(),
      pendingHighlight: null,
    }
  },

  effects: ["trackRenderedElements"],
  exit: ["cancelInitialFocus", "cancelFinalFocus", "cancelHighlightFrame"],

  context({ prop, bindable, getContext, getEvent }) {
    const initialValue = prop("value") ?? prop("defaultValue") ?? []
    const initialSelectedItems = prop("collection").findMany(initialValue)

    return {
      rendered: bindable<{ label: boolean }>(() => ({
        defaultValue: { label: true },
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
                  selectedItemMap: proposed.nextSelectedItemMap,
                })

          context.set("selectedItemMap", effective.nextSelectedItemMap)

          prop("onValueChange")?.({ value, items: proposed.selectedItems })
        },
      })),
      highlightedValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultHighlightedValue") || null,
        value: prop("highlightedValue"),
        onChange(value) {
          const item = prop("collection").find(value)
          prop("onHighlightChange")?.({ highlightedValue: value, highlightedItem: item })
        },
      })),
      inputValue: bindable<string>(() => {
        let inputValue = prop("inputValue") || prop("defaultInputValue")
        const value = prop("value") || prop("defaultValue")

        if (!inputValue.trim() && !prop("multiple")) {
          const valueAsString = prop("collection").stringifyMany(value)
          inputValue = match(prop("selectionBehavior"), {
            preserve: inputValue || valueAsString,
            replace: valueAsString,
            clear: "",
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
      highlightedItem: bindable<string | null>(() => {
        const highlightedValue = prop("highlightedValue")
        const highlightedItem = prop("collection").find(highlightedValue)
        return { defaultValue: highlightedItem }
      }),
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
    isInteractive: ({ prop }) => !(prop("readOnly") || prop("disabled")),
    autoComplete: ({ prop }) => prop("inputBehavior") === "autocomplete",
    autoHighlight: ({ prop }) => prop("inputBehavior") === "autohighlight",
    hasSelectedItems: ({ context }) => context.get("value").length > 0,
    selectedItems: ({ context, prop }) =>
      resolveSelectedItems({
        values: context.get("value"),
        collection: prop("collection"),
        selectedItemMap: context.get("selectedItemMap"),
      }),
    valueAsString: ({ computed, prop }) => prop("collection").stringifyItems(computed("selectedItems")),
    isCustomValue: ({ context, computed }) => context.get("inputValue") !== computed("valueAsString"),
  },

  watch({ context, prop, track, action, send }) {
    track([() => context.hash("value")], () => {
      action(["syncSelectedItems"])
    })
    track([() => context.get("inputValue")], () => {
      action(["syncInputValue", "announceResults"])
    })
    track([() => context.get("highlightedValue")], () => {
      action(["syncHighlightedItem", "autofillInputValue", "announceHighlightedItem"])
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
    "SELECTED_ITEMS.SYNC": {
      actions: ["syncSelectedItems"],
    },
    "HIGHLIGHTED_VALUE.SET": {
      actions: ["setHighlightedValue"],
    },
    "HIGHLIGHTED_VALUE.CLEAR": {
      actions: ["clearHighlightedValue"],
    },
    "ITEM.SELECT": {
      actions: ["selectItem"],
    },
    "ITEM.CLEAR": {
      actions: ["clearItem"],
    },
    "VALUE.SET": {
      actions: ["setValue"],
    },
    "INPUT_VALUE.SET": {
      actions: ["setInputValue"],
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
      // Runs after the closing transition's actions, so Enter can still select the pending highlight
      entry: ["clearPendingHighlight"],
      initial: "idle",
      states: {
        idle: {
          tags: ["idle"],
          entry: ["clearHighlightedValue"],
          on: {
            "CONTROLLED.OPEN": {
              target: "open.interacting",
              actions: ["setInitialFocus"],
            },
            "TRIGGER.CLICK": [
              {
                guard: "isOpenControlled",
                actions: ["setInitialFocus", "highlightFirstSelectedItem", "invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["setInitialFocus", "highlightFirstSelectedItem", "invokeOnOpen"],
              },
            ],
            "INPUT.CLICK": [
              {
                guard: "isOpenControlled",
                actions: ["highlightFirstSelectedItem", "invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["highlightFirstSelectedItem", "invokeOnOpen"],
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
            "VALUE.CLEAR": {
              target: "focused",
              actions: ["clearInputValue", "clearSelectedItems", "setInitialFocus"],
            },
          },
        },

        focused: {
          tags: ["focused"],
          entry: ["clearHighlightedValue"],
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
                actions: ["setInputValue", "invokeOnOpen", "highlightFirstItemIfNeeded"],
              },
              {
                guard: "openOnChange",
                target: "open.suggesting",
                actions: ["setInputValue", "invokeOnOpen", "highlightFirstItemIfNeeded"],
              },
              {
                actions: ["setInputValue"],
              },
            ],
            "LAYER.INTERACT_OUTSIDE": {
              target: "idle",
            },
            "INPUT.ESCAPE": {
              guard: and("isCustomValue", not("allowCustomValue")),
              actions: ["revertInputValue"],
            },
            "INPUT.BLUR": {
              target: "idle",
            },
            "INPUT.CLICK": [
              {
                guard: "isOpenControlled",
                actions: ["highlightFirstSelectedItem", "invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["highlightFirstSelectedItem", "invokeOnOpen"],
              },
            ],
            "TRIGGER.CLICK": [
              {
                guard: "isOpenControlled",
                actions: ["setInitialFocus", "highlightFirstSelectedItem", "invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["setInitialFocus", "highlightFirstSelectedItem", "invokeOnOpen"],
              },
            ],
            "INPUT.ARROW_DOWN": [
              // == group 1 ==
              {
                guard: and("isOpenControlled", "autoComplete"),
                actions: ["invokeOnOpen"],
              },
              {
                guard: "autoComplete",
                target: "open.interacting",
                actions: ["invokeOnOpen"],
              },
              // == group 2 ==
              {
                guard: "isOpenControlled",
                actions: ["highlightFirstOrSelectedItem", "invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["highlightFirstOrSelectedItem", "invokeOnOpen"],
              },
            ],
            "INPUT.ARROW_UP": [
              // == group 1 ==
              {
                guard: and("isOpenControlled", "autoComplete"),
                actions: ["invokeOnOpen"],
              },
              {
                guard: "autoComplete",
                target: "open.interacting",
                actions: ["invokeOnOpen"],
              },
              // == group 2 ==
              {
                guard: "isOpenControlled",
                actions: ["highlightLastOrSelectedItem", "invokeOnOpen"],
              },
              {
                target: "open.interacting",
                actions: ["highlightLastOrSelectedItem", "invokeOnOpen"],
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
      exit: ["cancelHighlightFrame"],
      effects: [
        "trackFocusVisible",
        "scrollToHighlightedItem",
        "trackDismissableLayer",
        "trackPlacement",
        "trackLiveRegion",
      ],
      on: {
        "CONTROLLED.CLOSE": [
          {
            guard: "restoreFocus",
            target: "closed.focused",
            actions: ["setFinalFocus"],
          },
          {
            target: "closed.idle",
          },
        ],
        "INPUT.ENTER": [
          // == group 1 ==
          {
            guard: and("isOpenControlled", "isCustomValue", not("hasHighlightedItem"), not("allowCustomValue")),
            actions: ["revertInputValue", "invokeOnClose"],
          },
          {
            guard: and("isCustomValue", not("hasHighlightedItem"), not("allowCustomValue")),
            target: "closed.focused",
            actions: ["revertInputValue", "invokeOnClose"],
          },
          // == group 2 ==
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
            guard: and("isOpenControlled", "closeOnSelect"),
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
        "TRIGGER.CLICK": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "closed.focused",
            actions: ["invokeOnClose"],
          },
        ],
        "LAYER.INTERACT_OUTSIDE": [
          // == group 1 ==
          {
            guard: and("isOpenControlled", "isCustomValue", not("allowCustomValue")),
            actions: ["revertInputValue", "invokeOnClose"],
          },
          {
            guard: and("isCustomValue", not("allowCustomValue")),
            target: "closed.idle",
            actions: ["revertInputValue", "invokeOnClose"],
          },
          // == group 2 ==
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "closed.idle",
            actions: ["invokeOnClose"],
          },
        ],
        CLOSE: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "closed.focused",
            actions: ["invokeOnClose", "setFinalFocus"],
          },
        ],
        "VALUE.CLEAR": [
          {
            guard: "isOpenControlled",
            actions: ["clearInputValue", "clearSelectedItems", "invokeOnClose", "scrollContentToTop"],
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
                guard: and("isHighlightedItemRemoved", "hasCollectionItems", "autoHighlight"),
                actions: ["clearHighlightedValue", "highlightFirstItem"],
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
            "INPUT.ARROW_DOWN": [
              {
                guard: and("autoComplete", "isLastItemHighlighted"),
                actions: ["clearHighlightedValue", "scrollContentToTop"],
              },
              {
                actions: ["highlightNextItem"],
              },
            ],
            "INPUT.ARROW_UP": [
              {
                guard: and("autoComplete", "isFirstItemHighlighted"),
                actions: ["clearHighlightedValue"],
              },
              {
                actions: ["highlightPrevItem"],
              },
            ],
            "INPUT.CHANGE": [
              {
                guard: "autoComplete",
                target: "suggesting",
                actions: ["setInputValue", "scrollContentToTop"],
              },
              {
                target: "suggesting",
                actions: ["clearHighlightedValue", "setInputValue", "scrollContentToTop"],
              },
            ],
            "ITEM.POINTER_MOVE": {
              actions: ["setHighlightedValue"],
            },
            "ITEM.POINTER_LEAVE": {
              actions: ["clearHighlightedValue"],
            },
            "LAYER.ESCAPE": [
              {
                guard: and("isOpenControlled", "autoComplete"),
                actions: ["syncInputValue", "invokeOnClose"],
              },
              {
                guard: "autoComplete",
                target: "closed.focused",
                actions: ["syncInputValue", "invokeOnClose"],
              },
              {
                guard: "isOpenControlled",
                actions: ["invokeOnClose"],
              },
              {
                target: "closed.focused",
                actions: ["invokeOnClose", "setFinalFocus"],
              },
            ],
          },
        },

        suggesting: {
          exit: ["cancelResultsAnnouncement"],
          on: {
            CHILDREN_CHANGE: [
              {
                guard: and("isHighlightedItemRemoved", "hasCollectionItems", "autoHighlight"),
                actions: ["clearHighlightedValue", "highlightFirstItem"],
              },
              {
                guard: "isHighlightedItemRemoved",
                actions: ["clearHighlightedValue"],
              },
              {
                guard: "autoHighlight",
                actions: ["highlightFirstItem"],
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
            "INPUT.CHANGE": {
              actions: ["setInputValue", "scrollContentToTop"],
            },
            "LAYER.ESCAPE": [
              {
                guard: "isOpenControlled",
                actions: ["invokeOnClose"],
              },
              {
                target: "closed.focused",
                actions: ["invokeOnClose"],
              },
            ],
            "ITEM.POINTER_MOVE": {
              target: "interacting",
              actions: ["setHighlightedValue"],
            },
            "ITEM.POINTER_LEAVE": {
              actions: ["clearHighlightedValue"],
            },
          },
        },
      },
    },
  },

  implementations: {
    guards: {
      isInputValueEmpty: ({ computed }) => computed("isInputValueEmpty"),
      autoComplete: ({ computed, prop }) => computed("autoComplete") && !prop("multiple"),
      autoHighlight: ({ computed }) => computed("autoHighlight"),
      isFirstItemHighlighted: (params) => params.prop("collection").firstValue === getHighlightedValue(params),
      isLastItemHighlighted: (params) => params.prop("collection").lastValue === getHighlightedValue(params),
      isCustomValue: ({ computed }) => computed("isCustomValue"),
      allowCustomValue: ({ prop }) => !!prop("allowCustomValue"),
      hasHighlightedItem: (params) => getHighlightedValue(params) != null,
      closeOnSelect: ({ prop }) => !!prop("closeOnSelect"),
      isOpenControlled: ({ prop }) => prop("open") != null,
      openOnChange: ({ prop, context }) => {
        const openOnChange = prop("openOnChange")
        if (isBoolean(openOnChange)) return openOnChange
        return !!openOnChange?.({ inputValue: context.get("inputValue") })
      },
      restoreFocus: ({ event }) => {
        const restoreFocus = event.restoreFocus ?? event.previousEvent?.restoreFocus
        return restoreFocus == null ? true : !!restoreFocus
      },
      isChangeEvent: ({ event }) => event.previousEvent?.type === "INPUT.CHANGE",
      autoFocus: ({ prop }) => !!prop("autoFocus"),
      isHighlightedItemRemoved: ({ prop, context }) => !prop("collection").has(context.get("highlightedValue")),
      hasCollectionItems: ({ prop }) => prop("collection").size > 0,
    },

    effects: {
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
      trackDismissableLayer({ send, prop, scope }) {
        if (prop("disableLayer")) return
        const contentEl = () => dom.getContentEl(scope)
        return trackDismissableElement(contentEl, {
          type: "listbox",
          defer: true,
          getRootNode: scope.getRootNode,
          layerStyleTargets: [() => dom.getPositionerEl(scope)],
          exclude: () => [dom.getInputEl(scope), dom.getTriggerEl(scope), dom.getClearTriggerEl(scope)],
          onFocusOutside: prop("onFocusOutside"),
          onPointerDownOutside: prop("onPointerDownOutside"),
          onInteractOutside: prop("onInteractOutside"),
          onEscapeKeyDown(event) {
            event.preventDefault()
            event.stopPropagation()
            send({ type: "LAYER.ESCAPE", src: "escape-key" })
          },
          onDismiss() {
            send({ type: "LAYER.INTERACT_OUTSIDE", src: "interact-outside", restoreFocus: false })
          },
        })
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
        const inputEl = dom.getInputEl(scope)

        let cleanups: VoidFunction[] = []

        const exec = (immediate: boolean) => {
          // don't scroll into view if we're using the pointer (or null when focus-trap autofocuses)
          const modality = getInteractionModality()
          if (modality === "pointer") return

          const highlightedValue = context.get("highlightedValue")
          if (!highlightedValue) return

          const contentEl = dom.getContentEl(scope)

          const scrollToIndexFn = prop("scrollToIndexFn")
          if (scrollToIndexFn) {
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
            scrollToNearest(itemEl, { rootEl: contentEl })
          })
          cleanups.push(raf_cleanup)
        }

        // Reset on open, not close, where it would show during an exit animation
        const rafCleanup = raf(() => {
          resetContentScroll({ prop, scope })
          setInteractionModality("virtual")
          exec(true)
        })
        cleanups.push(rafCleanup)

        const observerCleanup = observeAttributes(inputEl, {
          attributes: ["aria-activedescendant"],
          callback: () => exec(false),
        })
        cleanups.push(observerCleanup)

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
        const { context, event } = params
        if (event.value == null) return
        cancelPendingHighlight(params)
        context.set("highlightedValue", event.value)
      },
      clearHighlightedValue({ context }) {
        context.set("highlightedValue", null)
      },
      selectHighlightedItem(params) {
        const { context, event, prop } = params
        const collection = prop("collection")

        // check if item is valid
        const highlightedValue = getHighlightedValue(params)
        if (!highlightedValue || !collection.has(highlightedValue)) return

        // select item
        const nextValue = prop("multiple") ? addOrRemove(context.get("value"), highlightedValue) : [highlightedValue]
        prop("onSelect")?.({
          value: nextValue,
          itemValue: highlightedValue,
          modifiers: getModifierKeys(event.modifiers),
        })
        context.set("value", nextValue)

        // set input value
        const inputValue = match(prop("selectionBehavior"), {
          preserve: context.get("inputValue"),
          replace: collection.stringifyMany(nextValue),
          clear: "",
        })
        context.set("inputValue", inputValue)
      },
      scrollToHighlightedItem({ context, prop, scope }) {
        nextTick(() => {
          const highlightedValue = context.get("highlightedValue")
          if (highlightedValue == null) return

          const itemEl = dom.getItemEl(scope, highlightedValue)
          const contentEl = dom.getContentEl(scope)

          const scrollToIndexFn = prop("scrollToIndexFn")
          if (scrollToIndexFn) {
            const highlightedIndex = prop("collection").indexOf(highlightedValue)
            scrollToIndexFn({
              index: highlightedIndex,
              immediate: true,
              getElement: () => dom.getItemEl(scope, highlightedValue),
            })
            return
          }

          scrollToNearest(itemEl, { rootEl: contentEl })
        })
      },
      selectItem(params) {
        const { context, event, flush, prop } = params
        if (event.value == null) return
        flush(() => {
          const nextValue = prop("multiple") ? addOrRemove(context.get("value"), event.value) : [event.value]
          prop("onSelect")?.({ value: nextValue, itemValue: event.value, modifiers: getModifierKeys(event.modifiers) })
          context.set("value", nextValue)

          // set input value
          const inputValue = match(prop("selectionBehavior"), {
            preserve: context.get("inputValue"),
            replace: prop("collection").stringifyMany(nextValue),
            clear: "",
          })
          context.set("inputValue", inputValue)
        })
      },
      clearItem(params) {
        const { context, event, flush, prop } = params
        if (event.value == null) return
        flush(() => {
          const nextValue = remove(context.get("value"), event.value)
          context.set("value", nextValue)

          // set input value
          const inputValue = match(prop("selectionBehavior"), {
            preserve: context.get("inputValue"),
            replace: prop("collection").stringifyMany(nextValue),
            clear: "",
          })
          context.set("inputValue", inputValue)
        })
      },
      setInitialFocus({ scope, refs }) {
        refs.get("initialFocusFrame").request(() => {
          dom.focusInputEl(scope)
        })
      },
      cancelInitialFocus({ refs }) {
        refs.get("initialFocusFrame").cancel()
      },
      setFinalFocus({ scope, refs }) {
        refs.get("finalFocusFrame").request(() => {
          const triggerEl = dom.getTriggerEl(scope)
          if (triggerEl?.dataset.focusable == null) {
            dom.focusInputEl(scope)
          } else {
            dom.focusTriggerEl(scope)
          }
        })
      },
      cancelFinalFocus({ refs }) {
        refs.get("finalFocusFrame").cancel()
      },
      cancelHighlightFrame({ refs }) {
        refs.get("highlightFrame").cancel()
      },
      clearPendingHighlight({ refs }) {
        refs.set("pendingHighlight", null)
      },
      syncInputValue({ context, scope, event }) {
        const inputEl = dom.getInputEl(scope)

        if (!inputEl) return
        inputEl.value = context.get("inputValue")

        queueMicrotask(() => {
          if (event.current().type === "INPUT.CHANGE") return
          setCaretToEnd(inputEl)
        })
      },
      setInputValue({ context, event }) {
        context.set("inputValue", event.value)
      },
      clearInputValue({ context }) {
        context.set("inputValue", "")
      },
      revertInputValue({ context, prop, computed }) {
        const selectionBehavior = prop("selectionBehavior")
        const inputValue = match(selectionBehavior, {
          replace: computed("hasSelectedItems") ? computed("valueAsString") : "",
          preserve: context.get("inputValue"),
          clear: "",
        })
        context.set("inputValue", inputValue)
      },
      setValue(params) {
        const { context, flush, event, prop } = params
        flush(() => {
          context.set("value", event.value)

          // set input value
          const inputValue = match(prop("selectionBehavior"), {
            preserve: context.get("inputValue"),
            replace: prop("collection").stringifyMany(event.value),
            clear: "",
          })
          context.set("inputValue", inputValue)
        })
      },
      clearSelectedItems(params) {
        const { context, flush, prop } = params
        flush(() => {
          context.set("value", [])

          // set input value
          const inputValue = match(prop("selectionBehavior"), {
            preserve: context.get("inputValue"),
            replace: prop("collection").stringifyMany([]),
            clear: "",
          })
          context.set("inputValue", inputValue)
        })
      },
      scrollContentToTop({ prop, scope }) {
        resetContentScroll({ prop, scope })
      },
      invokeOnOpen({ prop, event, context }) {
        const reason = getOpenChangeReason(event)
        prop("onOpenChange")?.({ open: true, reason, value: context.get("value") })
      },
      invokeOnClose({ prop, event, context }) {
        const reason = getOpenChangeReason(event)
        prop("onOpenChange")?.({ open: false, reason, value: context.get("value") })
      },
      highlightFirstItem(params) {
        const { context, prop, scope } = params
        const getValue = () => prop("collection").firstValue
        // wait a frame if the content is not mounted yet
        if (!dom.getContentEl(scope)) return requestHighlight(params, getValue)
        cancelPendingHighlight(params)
        queueMicrotask(() => {
          const value = getValue()
          if (value) context.set("highlightedValue", value)
        })
      },
      highlightFirstItemIfNeeded({ computed, action }) {
        if (!computed("autoHighlight")) return
        action(["highlightFirstItem"])
      },
      highlightLastItem(params) {
        const { context, prop, scope } = params
        const getValue = () => prop("collection").lastValue
        // wait a frame if the content is not mounted yet
        if (!dom.getContentEl(scope)) return requestHighlight(params, getValue)
        cancelPendingHighlight(params)
        queueMicrotask(() => {
          const value = getValue()
          if (value) context.set("highlightedValue", value)
        })
      },
      highlightNextItem(params) {
        const { context, prop } = params
        let value: string | null = null
        const highlightedValue = getHighlightedValue(params)
        cancelPendingHighlight(params)
        const collection = prop("collection")
        if (highlightedValue) {
          value = collection.getNextValue(highlightedValue)
          if (!value && prop("loopFocus")) value = collection.firstValue
        } else {
          value = collection.firstValue
        }
        value ??= highlightedValue
        if (value) context.set("highlightedValue", value)
      },
      highlightPrevItem(params) {
        const { context, prop } = params
        let value: string | null = null
        const highlightedValue = getHighlightedValue(params)
        cancelPendingHighlight(params)
        const collection = prop("collection")
        if (highlightedValue) {
          value = collection.getPreviousValue(highlightedValue)
          if (!value && prop("loopFocus")) value = collection.lastValue
        } else {
          value = collection.lastValue
        }
        value ??= highlightedValue
        if (value) context.set("highlightedValue", value)
      },
      highlightFirstSelectedItem(params) {
        const { context, prop } = params
        requestHighlight(params, () => prop("collection").sort(context.get("value"))[0])
      },
      highlightFirstOrSelectedItem(params) {
        const { context, prop, computed } = params
        requestHighlight(params, () => {
          if (computed("hasSelectedItems")) return prop("collection").sort(context.get("value"))[0]
          return prop("collection").firstValue
        })
      },
      highlightLastOrSelectedItem(params) {
        const { context, prop, computed } = params
        requestHighlight(params, () => {
          const collection = prop("collection")
          if (computed("hasSelectedItems")) return collection.sort(context.get("value"))[0]
          return collection.lastValue
        })
      },
      autofillInputValue({ context, computed, prop, event, scope }) {
        const inputEl = dom.getInputEl(scope)
        const collection = prop("collection")
        if (!computed("autoComplete") || !inputEl || !event.keypress) return
        const valueText = collection.stringify(context.get("highlightedValue"))
        raf(() => {
          inputEl.value = valueText || context.get("inputValue")
        })
      },
      syncSelectedItems(params) {
        queueMicrotask(() => {
          const { context, prop } = params
          const collection = prop("collection")
          const value = context.get("value")
          const selectedItemMap = context.get("selectedItemMap")

          // sync selected item cache based on value
          const next = deriveSelectionState({ values: value, collection, selectedItemMap })
          context.set("selectedItemMap", next.nextSelectedItemMap)

          // set input value
          const inputValue = match(prop("selectionBehavior"), {
            preserve: context.get("inputValue"),
            replace: collection.stringifyMany(value),
            clear: "",
          })
          context.set("inputValue", inputValue)
        })
      },
      syncHighlightedItem({ context, prop }) {
        const item = prop("collection").find(context.get("highlightedValue"))
        context.set("highlightedItem", item)
      },
      announceHighlightedItem({ context, prop, refs }) {
        if (!isApple()) return
        const value = context.get("highlightedValue")
        const optionText = value ? prop("collection").stringifyItem(prop("collection").find(value)) : null
        if (!optionText) return
        const isSelected = value ? context.get("value").includes(value) : false
        const translations = mergeWithDefault(defaultTranslations, prop("translations"))
        const message = translations.highlightedItem({ label: optionText, selected: isSelected })
        if (message) refs.get("liveRegion")?.announce(message)
      },
      announceResults({ refs, prop }) {
        refs.get("resultsRegion")?.announce(getResultsMessage(prop), RESULTS_ANNOUNCEMENT_DELAY)
      },
      cancelResultsAnnouncement({ refs }) {
        refs.get("resultsRegion")?.cancel()
      },
      toggleVisibility({ event, send, prop }) {
        send({ type: prop("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE", previousEvent: event })
      },
    },
  },
})

type HighlightParams = Pick<Params<ComboboxSchema>, "context" | "refs">

// The first highlight after opening waits a frame. Until it runs, keys act on the item it will highlight,
// so a key pressed right after opening isn't dropped or overwritten.
function requestHighlight({ context, refs }: HighlightParams, getValue: () => string | null | undefined) {
  refs.set("pendingHighlight", getValue)
  refs.get("highlightFrame").request(() => {
    refs.set("pendingHighlight", null)
    const value = getValue()
    if (value) context.set("highlightedValue", value)
  })
}

function getHighlightedValue({ context, refs }: HighlightParams): string | null {
  const pending = refs.get("pendingHighlight")
  return pending ? (pending() ?? null) : context.get("highlightedValue")
}

function cancelPendingHighlight({ refs }: Pick<HighlightParams, "refs">) {
  refs.get("highlightFrame").cancel()
  refs.set("pendingHighlight", null)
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

function resetContentScroll({ prop, scope }: Pick<Params<ComboboxSchema>, "prop" | "scope">) {
  const scrollToIndexFn = prop("scrollToIndexFn")
  if (scrollToIndexFn) {
    const firstValue = prop("collection").firstValue
    scrollToIndexFn({ index: 0, immediate: true, getElement: () => dom.getItemEl(scope, firstValue) })
  } else {
    const contentEl = dom.getContentEl(scope)
    if (contentEl) contentEl.scrollTop = 0
  }
}
