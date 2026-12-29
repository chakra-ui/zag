import type { CollectionItem } from "@zag-js/collection"
import { Selection, createSelectedItemMap, deriveSelectionState, resolveSelectedItems } from "@zag-js/collection"
import { setup, type Params } from "@zag-js/core"
import { AnimationFrame, contains, isFocusOutside, tryFocusElement, whenNode } from "@zag-js/dom-query"
import { getInteractionModality, trackFocusVisible as trackFocusVisibleFn } from "@zag-js/dom-query/focus-visible"
import { createSharedMutationObserver } from "@zag-js/dom-query/observe"
import { trackFocusRecovery } from "@zag-js/dom-query/popup"
import { scrollIntoView } from "@zag-js/dom-query/scroll"
import { isEqual } from "@zag-js/utils/object"
import { createTypeahead } from "@zag-js/utils/search"
import { collection } from "./gridlist.collection"
import * as dom from "./gridlist.dom"
import type { FocusChangeReason, GridListSchema, ValueChangeReason } from "./gridlist.types"

const focusedValueObserver = /* @__PURE__ */ createSharedMutationObserver({ attributeFilter: ["data-focusedvalue"] })

const { createMachine } = setup<GridListSchema>()

export const machine = createMachine({
  props({ props }) {
    return {
      loopFocus: false,
      defaultValue: [],
      typeahead: true,
      collection: collection.empty(),
      selectionMode: "single",
      deselectable: true,
      pageSize: 10,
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
          const { selectedItems, nextSelectedItemMap } = deriveSelectionState({
            values: value,
            collection,
            selectedItemMap,
          })
          context.set("selectedItemMap", nextSelectedItemMap)
          const reason = getEvent().src as ValueChangeReason | undefined
          return prop("onValueChange")?.({ value, items: selectedItems, reason })
        },
      })),

      focusedValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultFocusedValue") || null,
        value: prop("focusedValue"),
        sync: true,
        onChange(value) {
          prop("onFocusChange")?.({
            focusedValue: value,
            focusedItem: prop("collection").find(value),
            reason: getRefs().get("focusReason"),
          })
        },
      })),

      focusedItem: bindable<CollectionItem | null>(() => ({
        defaultValue: null,
      })),

      selectedItemMap: bindable<Map<string, CollectionItem>>(() => ({
        defaultValue: createSelectedItemMap({
          selectedItems: initialSelectedItems,
          collection: prop("collection"),
        }),
      })),

      focused: bindable(() => ({
        sync: true,
        defaultValue: false,
      })),
    }
  },

  refs() {
    return {
      focusReason: undefined,
      typeahead: createTypeahead(),
      focusVisible: false,
      focusFrame: AnimationFrame.create(),
      // range anchor: a click moves `focusedValue` before it lands
      anchorValue: null,
      currentValue: null,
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
    hasCheckbox: ({ prop }) => prop("selectionMode") === "multiple",
  },

  initialState() {
    return "idle"
  },

  exit: ["cancelFocusFrame", "resetTypeahead"],

  watch({ context, prop, track, action }) {
    track([() => context.get("focusedValue")], () => {
      action(["syncFocusedItem"])
    })
    track([() => prop("collection").toString()], () => {
      action(["syncFocusedValue"])
    })
  },

  effects: ["trackFocusVisible", "trackFocusRecovery"],

  on: {
    "FOCUSED_VALUE.SET": {
      actions: ["setFocusedItem"],
    },
    "ITEM.SELECT": {
      actions: ["selectItem"],
    },
    "VALUE.SET": {
      actions: ["setSelectedItems"],
    },
    "VALUE.CLEAR": {
      actions: ["clearSelectedItems"],
    },
  },

  states: {
    idle: {
      effects: ["scrollToFocusedItem"],
      on: {
        "GRID.FOCUS": [
          {
            guard: "hasFocusedValue",
            actions: ["setFocused", "focusCurrentItem"],
          },
          {
            guard: "hasSelectedValue",
            actions: ["setFocused", "setFirstSelectedAsFocused"],
          },
          {
            actions: ["setFocused", "setDefaultFocusedValue"],
          },
        ],
        "GRID.BLUR": {
          actions: ["clearFocused"],
        },
        "ITEM.FOCUS": {
          actions: ["setFocused", "focusItemFromDom"],
        },
        "ITEM.CLICK": {
          actions: ["focusClickedItem", "selectFocusedItem"],
        },
        "ITEM.ACTION": {
          actions: ["invokeOnAction"],
        },
        TYPEAHEAD: {
          actions: ["setFocused", "focusMatchingItem"],
        },
        "ITEM.POINTER_MOVE": {
          actions: ["focusItem"],
        },
        "ITEM.POINTER_LEAVE": {
          actions: ["clearFocusedItem"],
        },
        NAVIGATE: {
          actions: ["setFocused", "focusNavigatedItem", "selectWithKeyboard"],
        },
        "ESCAPE.KEY": {
          actions: ["handleEscape"],
        },
      },
    },
  },

  implementations: {
    guards: {
      hasSelectedValue: ({ context }) => context.get("value").length > 0,
      hasFocusedValue: ({ context }) => context.get("focusedValue") != null,
    },

    effects: {
      trackFocusVisible: ({ scope, refs }) => {
        return trackFocusVisibleFn({
          root: scope.getRootNode?.(),
          onChange(details) {
            refs.set("focusVisible", details.isFocusVisible)
          },
        })
      },

      trackFocusRecovery({ scope, prop }) {
        return trackFocusRecovery(() => dom.getContentEl(scope), {
          getItemEls: () => dom.getEnabledItemEls(scope),
          getFallbackEls({ itemEl, nearestEls }) {
            const value = itemEl?.dataset.value
            // Rendered again as a new element, or virtualized and scrolled out
            if (value != null && prop("collection").has(value)) return [dom.getItemEl(scope, value)]
            return nearestEls
          },
        })
      },

      scrollToFocusedItem({ context, prop, scope }) {
        // Most recent pending focus retry; replaced on each nav.
        let cancelPendingFocus: VoidFunction | undefined

        const exec = () => {
          const focusedValue = context.get("focusedValue")
          if (focusedValue == null) return

          const modality = getInteractionModality()
          // don't scroll into view if we're using the pointer
          if (modality !== "keyboard") return

          const scrollToIndexFn = prop("scrollToIndexFn")
          if (scrollToIndexFn) {
            const index = prop("collection").indexOf(focusedValue)
            if (index < 0) return
            scrollToIndexFn({
              index,
              immediate: true,
              getElement: () => dom.getItemEl(scope, focusedValue),
            })
            // Retry focus across a few frames so the virtualizer has time to
            // render the target. Replaces any in-flight retry so a newer nav
            // cancels the older one automatically.
            cancelPendingFocus?.()
            cancelPendingFocus = tryFocusElement(() => dom.getItemEl(scope, focusedValue), {
              guard: () => context.get("focusedValue") === focusedValue,
              focusOptions: { preventScroll: true },
            })
            return
          }

          const contentEl = dom.getContentEl(scope)
          const rowEl = dom.getItemEl(scope, focusedValue)
          scrollIntoView(rowEl, { rootEl: contentEl, block: "nearest" })
        }

        // Coalesce rapid nav events into one exec per frame. AnimationFrame.request
        // cancels any previously pending frame, so successive schedule() calls
        // within one frame only result in one exec().
        const frame = AnimationFrame.create()
        const schedule = () => frame.request(exec)

        schedule()

        const contentEl = () => dom.getContentEl(scope)
        const stopObserver = whenNode(contentEl, (el) => focusedValueObserver.observe(el, schedule), { defer: true })

        return () => {
          cancelPendingFocus?.()
          frame.cleanup()
          stopObserver()
        }
      },
    },

    actions: {
      resetTypeahead({ refs }) {
        refs.get("typeahead").reset()
      },
      selectFocusedItem({ context, prop, event, computed, refs }) {
        const value = event.value ?? context.get("focusedValue")

        const collection = prop("collection")
        if (value == null || !collection.has(value)) return
        const item = collection.find(value)
        if (collection.getItemDisabled(item)) return

        const selectionMode = prop("selectionMode")
        if (selectionMode === "none") {
          prop("onAction")?.({ value, item })
          return
        }

        const selection = computed("selection")

        const anchorValue = refs.get("anchorValue") ?? event.anchorValue
        if (event.shiftKey && computed("multiple") && anchorValue) {
          const next = selection.extendSelection(collection, anchorValue, value, refs.get("currentValue"))
          context.set("value", Array.from(next))
          refs.set("currentValue", value)
        } else {
          const next = selection.select(collection, value, event.metaKey)
          if (next.size === 0 && !prop("deselectable")) return
          context.set("value", Array.from(next))
          refs.set("anchorValue", value)
          refs.set("currentValue", value)
        }
      },

      selectWithKeyboard({ context, prop, event, computed, refs }) {
        const selection = computed("selection")
        const collection = prop("collection")

        const anchorValue = refs.get("anchorValue") ?? event.anchorValue
        if (event.shiftKey && computed("multiple") && anchorValue) {
          const next = selection.extendSelection(collection, anchorValue, event.value, refs.get("currentValue"))
          context.set("value", Array.from(next))
          if (!refs.get("anchorValue")) refs.set("anchorValue", anchorValue)
          refs.set("currentValue", event.value)
          return
        }

        refs.set("anchorValue", event.value)
        refs.set("currentValue", event.value)

        if (prop("selectionMode") === "extended") {
          const next = selection.replaceSelection(collection, event.value)
          context.set("value", Array.from(next))
        }
      },

      focusItem({ context, event, refs }) {
        setFocusedValue({ context, refs }, event.value, "pointer")
      },

      focusMatchingItem(params) {
        const { context, prop, event, refs } = params
        const value = prop("collection").findByText(refs.get("typeahead").type(event.key), {
          activeValue: context.get("focusedValue"),
        })

        if (value == null) return
        focusItemEl({ ...params, event: { ...event, value } }, "typeahead")
      },

      setFocusedItem(params) {
        focusItemEl(params, "script")
      },

      focusClickedItem(params) {
        focusItemEl(params, "pointer")
      },

      focusNavigatedItem(params) {
        focusItemEl(params, "keyboard")
      },

      focusItemFromDom(params) {
        focusItemEl(params, "focus")
      },

      clearFocusedItem({ context, refs }) {
        setFocusedValue({ context, refs }, null, "pointer")
      },

      selectItem({ context, prop, event, computed }) {
        const collection = prop("collection")
        const selection = computed("selection")

        const next = selection.select(collection, event.value)
        context.set("value", Array.from(next))
      },

      setSelectedItems({ context, event }) {
        context.set("value", event.value)
      },

      clearSelectedItems({ context, prop, event }) {
        if (event.value) {
          const current = context.get("value")
          const next = current.filter((v) => v !== event.value)
          context.set("value", next)
        } else {
          if (!prop("deselectable")) return
          context.set("value", [])
        }
      },

      handleEscape({ context, prop }) {
        if (!prop("deselectable")) return
        if (context.get("value").length === 0) return
        context.set("value", [])
      },

      syncFocusedItem({ context, prop }) {
        const collection = prop("collection")
        const focusedValue = context.get("focusedValue")
        const focusedItem = focusedValue ? collection.find(focusedValue) : null
        context.set("focusedItem", focusedItem)
      },

      syncFocusedValue({ context, prop }) {
        const focusedValue = context.get("focusedValue")
        if (focusedValue == null || prop("collection").has(focusedValue)) return
        // Called from a watcher, where a synced value can't flush
        queueMicrotask(() => {
          // Focus may have moved to another item by now
          if (context.get("focusedValue") === focusedValue) context.set("focusedValue", null)
        })
      },

      setFocused({ context }) {
        context.set("focused", true)
      },

      focusCurrentItem({ context, scope, refs }) {
        const focusedValue = context.get("focusedValue")
        if (focusedValue) {
          const focusedEl = scope.getActiveElement()
          const containers = [dom.getRootEl(scope)]
          refs.get("focusFrame").request(() => {
            const activeEl = scope.getActiveElement()
            if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
            const itemEl = dom.getItemEl(scope, focusedValue)
            itemEl?.focus({ preventScroll: true })
          })
        }
      },

      setDefaultFocusedValue({ context, prop, scope, refs }) {
        const collection = prop("collection")
        const firstValue = collection.firstValue
        if (firstValue != null) {
          context.set("focusedValue", firstValue)
          refs.get("focusFrame").request(() => {
            dom.getItemEl(scope, firstValue)?.focus({ preventScroll: true })
          })
        }
      },

      setFirstSelectedAsFocused({ context, scope, refs }) {
        const value = context.get("value")
        if (value.length > 0) {
          context.set("focusedValue", value[0])
          refs.get("focusFrame").request(() => {
            dom.getItemEl(scope, value[0])?.focus({ preventScroll: true })
          })
        }
      },

      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },

      clearFocused({ context }) {
        context.set("focused", false)
      },

      invokeOnAction({ prop, event }) {
        const collection = prop("collection")
        if (!collection.has(event.value)) return
        const item = collection.find(event.value)
        prop("onAction")?.({ value: event.value, item })
      },
    },
  },
})

/** Moves the focused item and records why, for `onFocusChange` */
function setFocusedValue(
  { context, refs }: Pick<Params<GridListSchema>, "context" | "refs">,
  value: string | null,
  reason: FocusChangeReason,
) {
  refs.set("focusReason", reason)
  context.set("focusedValue", value)
  refs.set("focusReason", undefined)
}

/** Focuses the event's item, unless focus is already on an interactive child of it */
function focusItemEl(params: Params<GridListSchema>, reason: FocusChangeReason) {
  const { context, event, scope, refs } = params
  setFocusedValue({ context, refs }, event.value, reason)
  if (!event.value) return

  refs.get("focusFrame").request(() => {
    const itemEl = dom.getItemEl(scope, event.value)
    if (!itemEl) return

    const activeElement = scope.getActiveElement()
    if (activeElement && activeElement !== itemEl && contains(itemEl, activeElement)) return

    if (scope.getDoc().activeElement !== itemEl) {
      itemEl.focus({ preventScroll: true })
    }
  })
}
