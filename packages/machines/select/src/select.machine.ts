import { createGuards, createMachine, type Params } from "@zag-js/core"
import { trackDismissableElement } from "@zag-js/dismissable"
import {
  AnimationFrame,
  getByTypeahead,
  getInitialFocus,
  isFocusOutside,
  markAsInternalChangeEvent,
  observeAttributes,
  raf,
  returnFocusTo,
  scrollToNearest,
  trackFormControl,
  trackRenderedParts,
} from "@zag-js/dom-query"
import { getInteractionModality, setInteractionModality, trackFocusVisible } from "@zag-js/focus-visible"
import { getPlacement, type Placement } from "@zag-js/popper"
import { addOrRemove, isEqual } from "@zag-js/utils"
import { createSelectedItemMap, deriveSelectionState, resolveSelectedItems } from "@zag-js/collection"
import { collection } from "./select.collection"
import * as dom from "./select.dom"
import type { CollectionItem, SelectSchema } from "./select.types"

const { and, not, or } = createGuards<SelectSchema>()

export const machine = createMachine<SelectSchema>({
  props({ props }) {
    return {
      loopFocus: false,
      closeOnSelect: !props.multiple,
      composite: true,
      defaultValue: [],
      ...props,
      collection: props.collection ?? collection.empty(),
      positioning: {
        placement: "bottom-start",
        gutter: 8,
        ...props.positioning,
      },
    }
  },

  context({ prop, bindable, getContext }) {
    const initialValue = prop("value") ?? prop("defaultValue") ?? []
    const initialSelectedItems = prop("collection").findMany(initialValue)

    return {
      rendered: bindable<{ label: boolean }>(() => ({
        defaultValue: { label: true },
      })),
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
          return prop("onValueChange")?.({ value, items: proposed.selectedItems })
        },
      })),
      highlightedValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultHighlightedValue") || null,
        value: prop("highlightedValue"),
        onChange(value) {
          prop("onHighlightChange")?.({
            highlightedValue: value,
            highlightedItem: prop("collection").find(value),
            highlightedIndex: prop("collection").indexOf(value),
          })
        },
      })),
      currentPlacement: bindable<Placement | undefined>(() => ({
        defaultValue: undefined,
      })),
      fieldsetDisabled: bindable(() => ({
        defaultValue: false,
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
    }
  },

  refs() {
    return {
      typeahead: { ...getByTypeahead.defaultOptions },
      initialFocusFrame: AnimationFrame.create(),
      triggerFocusFrame: AnimationFrame.create(),
      initialHighlight: null,
    }
  },

  computed: {
    hasSelectedItems: ({ context }) => context.get("value").length > 0,
    isTypingAhead: ({ refs }) => refs.get("typeahead").keysSoFar !== "",
    isDisabled: ({ prop, context }) => !!prop("disabled") || !!context.get("fieldsetDisabled"),
    isInteractive: ({ prop }) => !(prop("disabled") || prop("readOnly")),
    selectedItems: ({ context, prop }) =>
      resolveSelectedItems({
        values: context.get("value"),
        collection: prop("collection"),
        selectedItemMap: context.get("selectedItemMap"),
      }),
    valueAsString: ({ computed, prop }) => prop("collection").stringifyItems(computed("selectedItems")),
  },

  initialState({ prop }) {
    const open = prop("open") || prop("defaultOpen")
    return open ? "open" : "idle"
  },

  entry: ["syncSelectElement"],

  exit: ["cancelFocusFrames"],

  watch({ context, prop, track, action }) {
    track([() => context.get("value").toString()], () => {
      action(["syncSelectedItems", "syncSelectElement", "dispatchChangeEvent"])
    })
    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
    track([() => context.get("highlightedValue")], () => {
      action(["syncHighlightedItem"])
    })
    track([() => prop("collection").toString()], () => {
      action(["syncCollection", "syncInitialHighlight"])
    })
  },

  on: {
    "HIGHLIGHTED_VALUE.SET": {
      actions: ["setHighlightedItem"],
    },
    "HIGHLIGHTED_VALUE.CLEAR": {
      actions: ["clearHighlightedItem"],
    },
    "ITEM.SELECT": {
      actions: ["selectItem"],
    },
    "ITEM.CLEAR": {
      actions: ["clearItem"],
    },
    "VALUE.SET": {
      actions: ["setSelectedItems"],
    },
    "VALUE.CLEAR": {
      actions: ["clearSelectedItems"],
    },
    "CLEAR.CLICK": {
      actions: ["clearSelectedItems", "focusTriggerEl"],
    },
  },

  effects: ["trackFormControlState", "trackRenderedElements"],

  states: {
    idle: {
      tags: ["closed"],
      on: {
        "CONTROLLED.OPEN": [
          {
            guard: "isTriggerClickEvent",
            target: "open",
            actions: ["setInitialFocus", "highlightFirstSelectedItem"],
          },
          {
            target: "open",
            actions: ["setInitialFocus"],
          },
        ],
        "TRIGGER.CLICK": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen", "setInitialFocus", "highlightFirstSelectedItem"],
          },
        ],
        "TRIGGER.FOCUS": {
          target: "focused",
        },
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setInitialFocus", "invokeOnOpen"],
          },
        ],
      },
    },

    focused: {
      tags: ["closed"],
      on: {
        "CONTROLLED.OPEN": [
          {
            guard: "isTriggerClickEvent",
            target: "open",
            actions: ["setInitialFocus", "highlightFirstSelectedItem"],
          },
          {
            guard: "isTriggerArrowUpEvent",
            target: "open",
            actions: ["setInitialFocus", "highlightComputedLastItem"],
          },
          {
            guard: or("isTriggerArrowDownEvent", "isTriggerEnterEvent"),
            target: "open",
            actions: ["setInitialFocus", "highlightComputedFirstItem"],
          },
          {
            target: "open",
            actions: ["setInitialFocus"],
          },
        ],
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setInitialFocus", "invokeOnOpen"],
          },
        ],
        "TRIGGER.BLUR": {
          target: "idle",
        },
        "TRIGGER.CLICK": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setInitialFocus", "invokeOnOpen", "highlightFirstSelectedItem"],
          },
        ],
        "TRIGGER.ENTER": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setInitialFocus", "invokeOnOpen", "highlightComputedFirstItem"],
          },
        ],
        "TRIGGER.ARROW_UP": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setInitialFocus", "invokeOnOpen", "highlightComputedLastItem"],
          },
        ],
        "TRIGGER.ARROW_DOWN": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setInitialFocus", "invokeOnOpen", "highlightComputedFirstItem"],
          },
        ],
        "TRIGGER.ARROW_LEFT": [
          {
            guard: and(not("multiple"), "hasSelectedItems"),
            actions: ["selectPreviousItem"],
          },
          {
            guard: not("multiple"),
            actions: ["selectLastItem"],
          },
        ],
        "TRIGGER.ARROW_RIGHT": [
          {
            guard: and(not("multiple"), "hasSelectedItems"),
            actions: ["selectNextItem"],
          },
          {
            guard: not("multiple"),
            actions: ["selectFirstItem"],
          },
        ],
        "TRIGGER.HOME": {
          guard: not("multiple"),
          actions: ["selectFirstItem"],
        },
        "TRIGGER.END": {
          guard: not("multiple"),
          actions: ["selectLastItem"],
        },
        "TRIGGER.TYPEAHEAD": {
          guard: not("multiple"),
          actions: ["selectMatchingItem"],
        },
      },
    },

    open: {
      tags: ["open"],
      exit: ["cancelInitialFocus"],
      effects: ["trackDismissableElement", "trackFocusVisible", "computePlacement", "scrollToHighlightedItem"],
      on: {
        "CONTROLLED.CLOSE": [
          {
            guard: "restoreFocus",
            target: "focused",
            actions: ["focusTriggerEl", "clearHighlightedItem"],
          },
          {
            target: "idle",
            actions: ["clearHighlightedItem"],
          },
        ],
        CLOSE: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            guard: "restoreFocus",
            target: "focused",
            actions: ["invokeOnClose", "focusTriggerEl", "clearHighlightedItem"],
          },
          {
            target: "idle",
            actions: ["invokeOnClose", "clearHighlightedItem"],
          },
        ],
        "TRIGGER.CLICK": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "focused",
            actions: ["invokeOnClose", "clearHighlightedItem"],
          },
        ],
        "ITEM.CLICK": [
          {
            guard: and("closeOnSelect", "isOpenControlled"),
            actions: ["selectHighlightedItem", "invokeOnClose"],
          },
          {
            guard: "closeOnSelect",
            target: "focused",
            actions: ["selectHighlightedItem", "invokeOnClose", "focusTriggerEl", "clearHighlightedItem"],
          },
          {
            actions: ["selectHighlightedItem"],
          },
        ],
        "CONTENT.HOME": {
          actions: ["highlightFirstItem"],
        },
        "CONTENT.END": {
          actions: ["highlightLastItem"],
        },
        "CONTENT.ARROW_DOWN": [
          {
            guard: and("hasHighlightedItem", "loop", "isLastItemHighlighted"),
            actions: ["highlightFirstItem"],
          },
          {
            guard: "hasHighlightedItem",
            actions: ["highlightNextItem"],
          },
          {
            actions: ["highlightFirstItem"],
          },
        ],
        "CONTENT.ARROW_UP": [
          {
            guard: and("hasHighlightedItem", "loop", "isFirstItemHighlighted"),
            actions: ["highlightLastItem"],
          },
          {
            guard: "hasHighlightedItem",
            actions: ["highlightPreviousItem"],
          },
          {
            actions: ["highlightLastItem"],
          },
        ],
        "CONTENT.TYPEAHEAD": {
          actions: ["highlightMatchingItem"],
        },
        // The trigger keeps focus until `setInitialFocus` moves it into the content, so its keys act on the list
        "TRIGGER.ENTER": [
          {
            guard: and("closeOnSelect", "isOpenControlled"),
            actions: ["selectHighlightedItem", "invokeOnClose"],
          },
          {
            guard: "closeOnSelect",
            target: "focused",
            actions: ["selectHighlightedItem", "invokeOnClose", "focusTriggerEl", "clearHighlightedItem"],
          },
          {
            actions: ["selectHighlightedItem"],
          },
        ],
        "TRIGGER.HOME": {
          actions: ["highlightFirstItem"],
        },
        "TRIGGER.END": {
          actions: ["highlightLastItem"],
        },
        "TRIGGER.ARROW_DOWN": [
          {
            guard: and("hasHighlightedItem", "loop", "isLastItemHighlighted"),
            actions: ["highlightFirstItem"],
          },
          {
            guard: "hasHighlightedItem",
            actions: ["highlightNextItem"],
          },
          {
            actions: ["highlightFirstItem"],
          },
        ],
        "TRIGGER.ARROW_UP": [
          {
            guard: and("hasHighlightedItem", "loop", "isFirstItemHighlighted"),
            actions: ["highlightLastItem"],
          },
          {
            guard: "hasHighlightedItem",
            actions: ["highlightPreviousItem"],
          },
          {
            actions: ["highlightLastItem"],
          },
        ],
        "TRIGGER.TYPEAHEAD": {
          actions: ["highlightMatchingItem"],
        },
        "ITEM.POINTER_MOVE": {
          actions: ["highlightItem"],
        },
        "ITEM.POINTER_LEAVE": {
          actions: ["clearHighlightedItem"],
        },
        "POSITIONING.SET": {
          actions: ["reposition"],
        },
      },
    },
  },

  implementations: {
    guards: {
      loop: ({ prop }) => !!prop("loopFocus"),
      multiple: ({ prop }) => !!prop("multiple"),
      hasSelectedItems: ({ computed }) => !!computed("hasSelectedItems"),
      hasHighlightedItem: ({ context }) => context.get("highlightedValue") != null,
      isFirstItemHighlighted: ({ context, prop }) => context.get("highlightedValue") === prop("collection").firstValue,
      isLastItemHighlighted: ({ context, prop }) => context.get("highlightedValue") === prop("collection").lastValue,
      closeOnSelect: ({ prop, event }) => !!(event.closeOnSelect ?? prop("closeOnSelect")),
      restoreFocus: ({ event }) => restoreFocusFn(event),
      // guard assertions (for controlled mode)
      isOpenControlled: ({ prop }) => prop("open") !== undefined,
      isTriggerClickEvent: ({ event }) => event.previousEvent?.type === "TRIGGER.CLICK",
      isTriggerEnterEvent: ({ event }) => event.previousEvent?.type === "TRIGGER.ENTER",
      isTriggerArrowUpEvent: ({ event }) => event.previousEvent?.type === "TRIGGER.ARROW_UP",
      isTriggerArrowDownEvent: ({ event }) => event.previousEvent?.type === "TRIGGER.ARROW_DOWN",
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
      trackFormControlState({ context, scope }) {
        return trackFormControl(dom.getHiddenSelectEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            const value = context.initial("value")
            context.set("value", value)
          },
        })
      },

      trackDismissableElement({ scope, send, prop }) {
        const contentEl = () => dom.getContentEl(scope)
        let restoreFocus = true
        return trackDismissableElement(contentEl, {
          type: "listbox",
          defer: true,
          getRootNode: scope.getRootNode,
          layerStyleTargets: [() => dom.getPositionerEl(scope)],
          exclude: [dom.getTriggerEl(scope), dom.getClearTriggerEl(scope)],
          onFocusOutside: prop("onFocusOutside"),
          onPointerDownOutside: prop("onPointerDownOutside"),
          onInteractOutside(event) {
            prop("onInteractOutside")?.(event)
            restoreFocus = !(event.detail.focusable || event.detail.contextmenu)
          },
          onDismiss(event) {
            send({ type: "CLOSE", src: "interact-outside", restoreFocus, focusVisible: event?.type === "keydown" })
          },
        })
      },

      computePlacement({ context, prop, scope }) {
        const positioning = prop("positioning")
        context.set("currentPlacement", positioning.placement)
        const triggerEl = () => dom.getTriggerEl(scope)
        const positionerEl = () => dom.getPositionerEl(scope)
        return getPlacement(triggerEl, positionerEl, {
          defer: true,
          ...positioning,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },

      scrollToHighlightedItem({ context, prop, scope }) {
        const exec = (immediate: boolean) => {
          const highlightedValue = context.get("highlightedValue")
          if (highlightedValue == null) return

          // don't scroll into view if we're using the pointer (or null when focus-trap autofocuses)
          const modality = getInteractionModality()
          if (modality === "pointer") return

          const contentEl = dom.getContentEl(scope)

          const scrollToIndexFn = prop("scrollToIndexFn")
          if (scrollToIndexFn) {
            const highlightedIndex = prop("collection").indexOf(highlightedValue)
            scrollToIndexFn?.({
              index: highlightedIndex,
              immediate,
              getElement: () => dom.getItemEl(scope, highlightedValue),
            })
            return
          }

          const itemEl = dom.getItemEl(scope, highlightedValue)
          scrollToNearest(itemEl, { rootEl: contentEl })
        }

        // Reset on open, not close, where it would show during an exit animation
        const rafCleanup = raf(() => {
          scrollContentToTop({ prop, scope })
          setInteractionModality("virtual")
          exec(true)
        }, scope.getWin())

        const contentEl = () => dom.getContentEl(scope)
        const observerCleanup = observeAttributes(contentEl, {
          defer: true,
          attributes: ["data-activedescendant"],
          callback() {
            exec(false)
          },
        })

        return () => {
          rafCleanup()
          observerCleanup()
        }
      },
    },

    actions: {
      reposition({ context, prop, scope, event }) {
        const positionerEl = () => dom.getPositionerEl(scope)
        getPlacement(dom.getTriggerEl(scope), positionerEl, {
          ...prop("positioning"),
          ...event.options,
          defer: true,
          listeners: false,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },

      toggleVisibility({ send, prop, event }) {
        send({ type: prop("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE", previousEvent: event })
      },

      highlightPreviousItem({ context, prop, refs }) {
        refs.set("initialHighlight", null)
        const highlightedValue = context.get("highlightedValue")
        if (highlightedValue == null) return
        const value = prop("collection").getPreviousValue(highlightedValue, 1, prop("loopFocus"))
        if (value == null) return
        context.set("highlightedValue", value)
      },

      highlightNextItem({ context, prop, refs }) {
        refs.set("initialHighlight", null)
        const highlightedValue = context.get("highlightedValue")
        if (highlightedValue == null) return
        const value = prop("collection").getNextValue(highlightedValue, 1, prop("loopFocus"))
        if (value == null) return
        context.set("highlightedValue", value)
      },

      highlightFirstItem({ context, prop, refs }) {
        refs.set("initialHighlight", null)
        const value = prop("collection").firstValue
        context.set("highlightedValue", value)
      },

      highlightLastItem({ context, prop, refs }) {
        refs.set("initialHighlight", null)
        const value = prop("collection").lastValue
        context.set("highlightedValue", value)
      },

      setInitialFocus({ scope, refs }) {
        refs.get("initialFocusFrame").request(() => {
          const element = getInitialFocus({
            root: dom.getContentEl(scope),
          })
          if (!element) return
          element.focus({ preventScroll: true })
        }, scope.getWin())
      },

      focusTriggerEl({ event, scope, refs }) {
        if (!restoreFocusFn(event)) return
        const focusOptions = getReturnFocusOptions(event)
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getContentEl(scope), dom.getTriggerEl(scope)]
        refs.get("triggerFocusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          returnFocusTo(dom.getTriggerEl(scope), focusOptions)
        }, scope.getWin())
      },

      cancelInitialFocus({ refs }) {
        refs.get("initialFocusFrame").cancel()
      },

      cancelFocusFrames({ refs }) {
        refs.get("initialFocusFrame").cancel()
        refs.get("triggerFocusFrame").cancel()
      },

      selectHighlightedItem({ context, prop, event, refs }) {
        refs.set("initialHighlight", null)
        let value = event.value ?? context.get("highlightedValue")
        if (value == null || !prop("collection").has(value)) return

        prop("onSelect")?.({ value })

        const nullable = prop("deselectable") && !prop("multiple") && context.get("value").includes(value)
        value = nullable ? null : value
        context.set("value", (prev) => {
          if (value == null) return []
          if (prop("multiple")) return addOrRemove(prev, value)
          return [value]
        })
      },

      highlightComputedFirstItem({ refs, action }) {
        refs.set("initialHighlight", "first")
        action(["syncInitialHighlight"])
      },

      highlightComputedLastItem({ refs, action }) {
        refs.set("initialHighlight", "last")
        action(["syncInitialHighlight"])
      },

      highlightFirstSelectedItem({ refs, action }) {
        refs.set("initialHighlight", "selected")
        action(["syncInitialHighlight"])
      },

      // Re-applied when the items change until the user moves the highlight
      syncInitialHighlight({ context, prop, refs }) {
        const rule = refs.get("initialHighlight")
        if (!rule) return
        const collection = prop("collection")

        let value = collection.getFirstEnabledValue(context.get("value"))
        if (value == null && rule === "first") value = collection.firstValue
        if (value == null && rule === "last") value = collection.lastValue

        if (value != null) context.set("highlightedValue", value)
      },

      highlightItem({ context, event, refs }) {
        refs.set("initialHighlight", null)
        context.set("highlightedValue", event.value)
      },

      highlightMatchingItem({ context, prop, event, refs, scope }) {
        const value = prop("collection").search(event.key, {
          state: refs.get("typeahead"),
          win: scope.getWin(),
          currentValue: context.get("highlightedValue"),
        })

        if (value == null) return
        refs.set("initialHighlight", null)
        context.set("highlightedValue", value)
      },

      setHighlightedItem({ context, event, refs }) {
        refs.set("initialHighlight", null)
        context.set("highlightedValue", event.value)
      },

      clearHighlightedItem({ context, refs }) {
        refs.set("initialHighlight", null)
        context.set("highlightedValue", null)
      },

      selectItem({ context, prop, event }) {
        prop("onSelect")?.({ value: event.value })

        const nullable = prop("deselectable") && !prop("multiple") && context.get("value").includes(event.value)
        const value = nullable ? null : event.value
        context.set("value", (prev) => {
          if (value == null) return []
          if (prop("multiple")) return addOrRemove(prev, value)
          return [value]
        })
      },

      clearItem({ context, event }) {
        context.set("value", (prev) => prev.filter((v) => v !== event.value))
      },

      setSelectedItems({ context, event }) {
        context.set("value", event.value)
      },

      clearSelectedItems({ context }) {
        context.set("value", [])
      },

      selectPreviousItem({ context, prop }) {
        const [firstItem] = context.get("value")
        const value = prop("collection").getPreviousValue(firstItem)
        if (value) context.set("value", [value])
      },

      selectNextItem({ context, prop }) {
        const [firstItem] = context.get("value")
        const value = prop("collection").getNextValue(firstItem)
        if (value) context.set("value", [value])
      },

      selectFirstItem({ context, prop }) {
        const value = prop("collection").firstValue
        if (value) context.set("value", [value])
      },

      selectLastItem({ context, prop }) {
        const value = prop("collection").lastValue
        if (value) context.set("value", [value])
      },

      selectMatchingItem({ context, prop, event, refs, scope }) {
        const value = prop("collection").search(event.key, {
          state: refs.get("typeahead"),
          win: scope.getWin(),
          currentValue: context.get("value")[0],
        })
        if (value == null) return
        context.set("value", [value])
      },

      invokeOnOpen({ prop, context }) {
        prop("onOpenChange")?.({ open: true, value: context.get("value") })
      },

      invokeOnClose({ prop, context }) {
        prop("onOpenChange")?.({ open: false, value: context.get("value") })
      },

      syncSelectElement({ context, prop, scope }) {
        const selectEl = dom.getHiddenSelectEl(scope)
        if (!selectEl) return

        if (context.get("value").length === 0 && !prop("multiple")) {
          selectEl.selectedIndex = -1
          return
        }

        for (const option of selectEl.options) {
          option.selected = context.get("value").includes(option.value)
        }
      },

      syncCollection({ context, prop }) {
        const collection = prop("collection")

        const highlightedItem = collection.find(context.get("highlightedValue"))
        if (highlightedItem) context.set("highlightedItem", highlightedItem)

        const next = deriveSelectionState({
          values: context.get("value"),
          collection,
          selectedItemMap: context.get("selectedItemMap"),
        })
        context.set("selectedItemMap", next.nextSelectedItemMap)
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

      dispatchChangeEvent({ scope }) {
        queueMicrotask(() => {
          const node = dom.getHiddenSelectEl(scope)
          if (!node) return
          const win = scope.getWin()
          const evt = new win.Event("change", { bubbles: true, composed: true })
          node.dispatchEvent(markAsInternalChangeEvent(evt))
        })
      },
    },
  },
})

function restoreFocusFn(event: Record<string, any>) {
  const v = event.restoreFocus ?? event.previousEvent?.restoreFocus
  return v == null || !!v
}

// Show the focus ring when closed from the keyboard; leave it to the browser otherwise
function getReturnFocusOptions(event: Record<string, any>): FocusOptions {
  const focusVisible = event.focusVisible ?? event.previousEvent?.focusVisible
  return focusVisible ? { preventScroll: true, focusVisible: true } : { preventScroll: true }
}

function scrollContentToTop({ prop, scope }: Pick<Params<SelectSchema>, "prop" | "scope">) {
  const scrollToIndexFn = prop("scrollToIndexFn")
  if (scrollToIndexFn) {
    const firstValue = prop("collection").firstValue
    scrollToIndexFn({ index: 0, immediate: true, getElement: () => dom.getItemEl(scope, firstValue) })
  } else {
    dom.getContentEl(scope)?.scrollTo(0, 0)
  }
}
