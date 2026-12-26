import {
  Selection,
  createSelectedItemMap,
  deriveSelectionState,
  isGridCollection,
  resolveSelectedItems,
  type CollectionItem,
  type ListCollection,
  toggleSelectAll,
} from "@zag-js/collection"
import { setup, type Params } from "@zag-js/core"
import { AnimationFrame, raf, whenNode } from "@zag-js/dom-query"
import { createSharedMutationObserver } from "@zag-js/dom-query/observe"
import { scrollToNearest } from "@zag-js/dom-query/scroll"
import { getInteractionModality, setInteractionModality, trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import { isEqual } from "@zag-js/utils/object"
import { collection } from "./listbox.collection"
import { focusWithoutScroll } from "./utils/focus"
import { SELECT_ALL_VALUE } from "./utils/select-all"
import * as dom from "./listbox.dom"
import type { HighlightChangeReason, ListboxSchema, SelectionDetails, ValueChangeReason } from "./listbox.types"
import { createTypeahead } from "@zag-js/utils/search"

const activeDescendantObserver = /* @__PURE__ */ createSharedMutationObserver({
  attributeFilter: ["data-activedescendant"],
})

const { createMachine, or } = setup<ListboxSchema>()

export const machine = createMachine({
  props({ props }) {
    return {
      loopFocus: false,
      highlightOnHover: true,
      pageSize: 10,
      defaultValue: [],
      multiple: false,
      typeahead: true,
      collection: collection.empty(),
      orientation: "vertical",
      selectionMode: "single",
      virtualFocus: true,
      ...props,
    }
  },

  context({ prop, bindable, getContext, getEvent, getRefs }) {
    const initialValue = prop("value") ?? prop("defaultValue") ?? []
    const initialSelectedItems = prop("collection").findMany(initialValue)

    return {
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        isEqual,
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
          const reason = getEvent().src as ValueChangeReason | undefined
          return prop("onValueChange")?.({ value, items: proposed.selectedItems, reason })
        },
      })),

      highlightedValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultHighlightedValue") || null,
        value: prop("highlightedValue"),
        sync: true,
        onChange(value) {
          prop("onHighlightChange")?.({
            highlightedValue: value,
            highlightedItem: prop("collection").find(value),
            highlightedIndex: prop("collection").indexOf(value),
            reason: getRefs().get("highlightReason"),
          })
        },
      })),

      highlightedItem: bindable<CollectionItem | null>(() => ({
        defaultValue: null,
      })),

      selectedItemMap: bindable<Map<string, CollectionItem>>(() => {
        return {
          defaultValue: createSelectedItemMap({
            selectedItems: initialSelectedItems,
            collection: prop("collection"),
          }),
        }
      }),

      focused: bindable(() => ({
        sync: true,
        defaultValue: false,
      })),
    }
  },

  refs() {
    return {
      highlightReason: undefined,
      typeahead: createTypeahead(),
      focusVisible: false,
      inputState: { autoHighlight: false, focused: false },
      // range selection anchor, deliberately kept out of `highlightedValue` which hover overwrites
      anchorValue: null,
      currentValue: null,
      focusFrame: AnimationFrame.create(),
    }
  },

  computed: {
    hasSelectedItems: ({ context }) => context.get("value").length > 0,
    isTypingAhead: ({ refs }) => refs.get("typeahead").typing(),
    isInteractive: ({ prop }) => !prop("disabled"),
    selection: ({ context, prop }) => {
      const selection = new Selection(context.get("value"))
      selection.selectionMode = prop("selectionMode")
      selection.deselectable = !!prop("deselectable")
      return selection
    },
    multiple: ({ prop }) => prop("selectionMode") === "multiple" || prop("selectionMode") === "extended",
    selectedItems: ({ context, prop }) =>
      resolveSelectedItems({
        values: context.get("value"),
        collection: prop("collection"),
        selectedItemMap: context.get("selectedItemMap"),
      }),
    valueAsString: ({ computed, prop }) => prop("collection").stringifyItems(computed("selectedItems")),
  },

  exit: ["resetTypeahead", "cancelFocusFrame"],

  initialState() {
    return "idle"
  },

  watch({ context, prop, track, action }) {
    track([() => context.get("value").toString()], () => {
      action(["syncSelectedItems"])
    })
    track([() => context.get("highlightedValue")], () => {
      action(["syncHighlightedItem", "focusHighlightedItem"])
    })
    track([() => prop("collection").toString()], () => {
      action(["syncHighlightedValue"])
    })
  },

  effects: ["trackFocusVisible"],

  on: {
    "HIGHLIGHTED_VALUE.SET": {
      actions: ["setHighlightedItem"],
    },
    "HIGHLIGHT.CLEAR": {
      actions: ["clearHighlightedItem"],
    },
    "ITEM.SELECT": {
      actions: ["selectItem"],
    },
    "ITEM.CLEAR": {
      actions: ["clearItem"],
    },
    "VALUE.SET": {
      actions: ["setSelectedItems", "clearRangeEnd"],
    },
    "VALUE.CLEAR": {
      actions: ["clearSelectedItems", "clearRangeEnd"],
    },
    "HIGHLIGHT.FIRST": {
      actions: ["highlightFirstValue"],
    },
    "HIGHLIGHT.LAST": {
      actions: ["highlightLastValue"],
    },
    "HIGHLIGHT.NEXT": {
      actions: ["highlightNextValue"],
    },
    "HIGHLIGHT.PREV": {
      actions: ["highlightPreviousValue"],
    },
  },

  states: {
    idle: {
      effects: ["scrollToHighlightedItem"],
      on: {
        "INPUT.FOCUS": {
          actions: ["setFocused", "setInputState"],
        },
        "CONTENT.FOCUS": [
          {
            // Already focused: a handoff, not an entry
            guard: or("hasHighlightedValue", "isFocused"),
            actions: ["setFocused", "focusHighlightedItem"],
          },
          {
            actions: ["setFocused", "setDefaultHighlightedValue"],
          },
        ],
        "CONTENT.BLUR": {
          actions: ["clearFocused", "clearInputState"],
        },
        "ITEM.CLICK": {
          actions: ["highlightItem", "selectHighlightedItem"],
        },
        "ITEM.FOCUS": {
          actions: ["setFocused", "highlightFocusedItem"],
        },
        "CONTENT.TYPEAHEAD": {
          actions: ["setFocused", "highlightMatchingItem"],
        },
        "ITEM.POINTER_MOVE": {
          actions: ["highlightItem"],
        },
        NAVIGATE: {
          actions: ["setFocused", "highlightNavigatedItem", "selectWithKeyboard"],
        },
      },
    },
  },

  implementations: {
    guards: {
      hasHighlightedValue: ({ context }) => context.get("highlightedValue") != null,
      isFocused: ({ context }) => context.get("focused"),
    },

    effects: {
      trackFocusVisible: ({ scope, refs }) => {
        return trackFocusVisible({
          root: scope.getRootNode?.(),
          onChange(details) {
            refs.set("focusVisible", details.isFocusVisible)
          },
        })
      },

      scrollToHighlightedItem({ context, prop, scope }) {
        const exec = (immediate: boolean) => {
          const highlightedValue = context.get("highlightedValue")
          if (highlightedValue == null) return

          const modality = getInteractionModality()

          // don't scroll into view if we're using the pointer
          if (modality === "pointer") return

          const listEl = dom.getListEl(scope)

          // select-all isn't a virtualized row, so it scrolls like any element
          const scrollToIndexFn = prop("scrollToIndexFn")
          if (scrollToIndexFn && highlightedValue !== SELECT_ALL_VALUE) {
            const highlightedIndex = prop("collection").indexOf(highlightedValue)
            scrollToIndexFn?.({
              index: highlightedIndex,
              immediate,
              getElement() {
                return dom.getItemEl(scope, highlightedValue)
              },
            })
            return
          }

          const itemEl = dom.getItemEl(scope, highlightedValue)
          scrollToNearest(itemEl, { rootEl: listEl })
        }

        const rafCleanup = raf(() => {
          setInteractionModality("virtual")
          exec(true)
        })

        const listEl = () => dom.getListEl(scope)
        const observerCleanup = whenNode(listEl, (el) => activeDescendantObserver.observe(el, () => exec(false)), {
          defer: true,
        })

        return () => {
          rafCleanup()
          observerCleanup()
        }
      },
    },

    actions: {
      resetTypeahead({ refs }) {
        refs.get("typeahead").reset()
      },
      selectHighlightedItem({ context, prop, event, computed, refs }) {
        const value = event.value ?? context.get("highlightedValue")

        const collection = prop("collection")
        if (value === SELECT_ALL_VALUE) {
          if (!computed("multiple")) return
          const listCollection = collection as ListCollection<CollectionItem>
          context.set("value", toggleSelectAll(listCollection, context.get("value")))
          return
        }
        if (value == null || !collection.has(value)) return

        const selection = computed("selection")
        const anchorValue = refs.get("anchorValue")

        if (event.shiftKey && computed("multiple") && anchorValue != null) {
          const next = selection.extendSelection(collection, anchorValue, value, refs.get("currentValue"))
          invokeOnSelect(selection, next, prop("onSelect"))
          context.set("value", Array.from(next))
          refs.set("currentValue", value)
        } else {
          const next = selection.select(collection, value, event.metaKey)
          invokeOnSelect(selection, next, prop("onSelect"))
          context.set("value", Array.from(next))
          refs.set("anchorValue", value)
          refs.set("currentValue", value)
        }
      },

      selectWithKeyboard({ context, prop, event, computed, refs }) {
        // moving onto select-all neither selects nor anchors a range
        if (event.value === SELECT_ALL_VALUE) return
        const selection = computed("selection")
        const collection = prop("collection")
        const anchorValue = refs.get("anchorValue")

        if (event.shiftKey && computed("multiple") && anchorValue != null) {
          const next = selection.extendSelection(collection, anchorValue, event.value, refs.get("currentValue"))
          invokeOnSelect(selection, next, prop("onSelect"))
          context.set("value", Array.from(next))
          refs.set("currentValue", event.value)
          return
        }

        refs.set("anchorValue", event.value)
        refs.set("currentValue", event.value)

        if (prop("selectOnHighlight")) {
          const next = selection.replaceSelection(collection, event.value)
          invokeOnSelect(selection, next, prop("onSelect"))
          context.set("value", Array.from(next))
        }
      },

      highlightItem({ context, event, refs }) {
        setHighlight({ context, refs }, event.value, "pointer")
      },

      highlightNavigatedItem({ context, event, refs }) {
        setHighlight({ context, refs }, event.value, "keyboard")
      },

      highlightFocusedItem({ context, event, refs }) {
        // Echo of our own focus move
        if (context.get("highlightedValue") === event.value) return
        setHighlight({ context, refs }, event.value, "focus")
      },

      focusHighlightedItem({ context, prop, refs, scope }) {
        if (prop("virtualFocus")) return
        if (!context.get("focused")) return
        // The filter input owns focus
        if (refs.get("inputState").focused) return

        const value = context.get("highlightedValue")
        if (value == null) {
          focusWithoutScroll(dom.getListEl(scope))
          return
        }

        const itemEl = dom.getItemEl(scope, value)
        if (itemEl) {
          focusWithoutScroll(itemEl)
          return
        }

        // Virtualized row not mounted yet
        refs.get("focusFrame").request(() => {
          focusWithoutScroll(dom.getItemEl(scope, value) ?? dom.getListEl(scope))
        })
      },

      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },

      highlightMatchingItem({ context, prop, event, refs }) {
        const value = prop("collection").findByText(refs.get("typeahead").type(event.key), {
          activeValue: context.get("highlightedValue"),
        })

        if (value == null) return
        setHighlight({ context, refs }, value, "typeahead")
      },

      setHighlightedItem({ context, event, refs }) {
        setHighlight({ context, refs }, event.value, "script")
      },

      highlightFirstValue({ context, prop, refs }) {
        setHighlight({ context, refs }, prop("collection").firstValue ?? null, "script")
      },

      highlightLastValue({ context, prop, refs }) {
        setHighlight({ context, refs }, prop("collection").lastValue ?? null, "script")
      },

      highlightNextValue({ context, prop, refs }) {
        const collection = prop("collection")
        const highlightedValue = context.get("highlightedValue")
        let nextValue: string | null = null

        if (isGridCollection(collection) && highlightedValue) {
          nextValue = collection.getNextRowValue(highlightedValue, !!prop("loopFocus"))
        } else if (highlightedValue) {
          nextValue = collection.getNextValue(highlightedValue)
        }

        if (!nextValue && (prop("loopFocus") || !highlightedValue)) {
          nextValue = collection.firstValue
        }

        if (!nextValue) return
        setHighlight({ context, refs }, nextValue, "script")
      },

      highlightPreviousValue({ context, prop, refs }) {
        const collection = prop("collection")
        const highlightedValue = context.get("highlightedValue")
        let nextValue: string | null = null

        if (isGridCollection(collection) && highlightedValue) {
          nextValue = collection.getPreviousRowValue(highlightedValue, !!prop("loopFocus"))
        } else if (highlightedValue) {
          nextValue = collection.getPreviousValue(highlightedValue)
        }

        if (!nextValue && (prop("loopFocus") || !highlightedValue)) {
          nextValue = collection.lastValue
        }

        if (!nextValue) return
        setHighlight({ context, refs }, nextValue, "script")
      },

      clearHighlightedItem({ context }) {
        context.set("highlightedValue", null)
      },

      // keep the anchor so shift+click still extends, but drop the stale range end
      clearRangeEnd({ refs }) {
        refs.set("currentValue", null)
      },

      selectItem({ context, prop, event, computed }) {
        const collection = prop("collection")
        const selection = computed("selection")

        const next = selection.select(collection, event.value)
        invokeOnSelect(selection, next, prop("onSelect"))

        context.set("value", Array.from(next))
      },

      clearItem({ context, event, computed }) {
        const selection = computed("selection")
        const value = selection.deselect(event.value)
        context.set("value", Array.from(value))
      },

      setSelectedItems({ context, event }) {
        context.set("value", event.value)
      },

      clearSelectedItems({ context }) {
        context.set("value", [])
      },

      syncSelectedItems({ context, prop }) {
        const next = deriveSelectionState({
          values: context.get("value"),
          collection: prop("collection"),
          selectedItemMap: context.get("selectedItemMap"),
        })
        context.set("selectedItemMap", next.nextSelectedItemMap)
      },

      syncHighlightedItem({ context, prop }) {
        const collection = prop("collection")
        const highlightedValue = context.get("highlightedValue")
        const highlightedItem = highlightedValue ? collection.find(highlightedValue) : null
        context.set("highlightedItem", highlightedItem)
      },

      syncHighlightedValue({ context, prop, refs }) {
        const collection = prop("collection")
        const highlightedValue = context.get("highlightedValue")
        const { autoHighlight } = refs.get("inputState")

        const anchorValue = refs.get("anchorValue")
        if (anchorValue != null && !collection.has(anchorValue)) {
          refs.set("anchorValue", null)
          refs.set("currentValue", null)
        }

        // when autoHighlight is enabled, always highlight first item on collection change
        if (autoHighlight) {
          queueMicrotask(() => {
            context.set("highlightedValue", prop("collection").firstValue ?? null)
          })
          return
        }

        // if highlighted value is no longer in collection, clear it
        if (highlightedValue != null && highlightedValue !== SELECT_ALL_VALUE && !collection.has(highlightedValue)) {
          queueMicrotask(() => {
            context.set("highlightedValue", null)
          })
        }
      },

      setFocused({ context }) {
        context.set("focused", true)
      },

      setDefaultHighlightedValue({ context, prop }) {
        const collection = prop("collection")
        const value = context.get("value")
        // before the items load, keep the selected value so it's highlighted once they do
        const pendingValue = collection.size === 0 ? value[0] : null
        const firstValue = collection.getFirstEnabledValue(value) ?? collection.firstValue ?? pendingValue
        if (firstValue != null) {
          context.set("highlightedValue", firstValue)
        }
      },

      clearFocused({ context }) {
        context.set("focused", false)
      },

      setInputState({ refs, event }) {
        refs.set("inputState", { autoHighlight: !!event.autoHighlight, focused: true })
      },

      clearInputState({ refs }) {
        refs.set("inputState", { autoHighlight: false, focused: false })
      },
    },
  },
})

const diff = (a: Set<string>, b: Set<string>) => {
  const result = new Set(a)
  for (const item of b) result.delete(item)
  return result
}

function invokeOnSelect(current: Set<string>, next: Set<string>, onSelect?: (details: SelectionDetails) => void) {
  const added = diff(next, current)
  for (const item of added) {
    onSelect?.({ value: item })
  }
}

/** Moves the highlight and records why, for `onHighlightChange` */
function setHighlight(
  { context, refs }: Pick<Params<ListboxSchema>, "context" | "refs">,
  value: string | null,
  reason: HighlightChangeReason,
) {
  refs.set("highlightReason", reason)
  context.set("highlightedValue", value)
  refs.set("highlightReason", undefined)
}
