import {
  createListNavigation,
  createSelectedItemMap,
  deriveSelectionState,
  resolveSelectedItems,
  exceedsMaxSelected,
  toggleSelectAll,
} from "@zag-js/collection"
import { createGuards, createMachine, type Params, type TeardownReason } from "@zag-js/core"
import {
  isDismissable,
  isDismissedFromOutside,
  trackDismissableElement,
  type LayerSnapshot,
} from "@zag-js/dom-query/dismissable"
import {
  addDomEvent,
  AnimationFrame,
  contains,
  getEventTarget,
  isApple,
  isFocusOutside,
  raf,
  whenNode,
} from "@zag-js/dom-query"
import { getAdjacentTabbable, getInitialFocus } from "@zag-js/dom-query/tabbable"
import { markAsInternalChangeEvent, trackFormControl } from "@zag-js/dom-query/form"
import { createSharedMutationObserver, resizeObserverContentBox, trackRenderedParts } from "@zag-js/dom-query/observe"
import { scrollIntoView, scrollToNearest } from "@zag-js/dom-query/scroll"
import { lockScroll } from "@zag-js/dom-query/scroll-lock"
import { getInteractionModality, setInteractionModality, trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import { trackFocusRecovery } from "@zag-js/dom-query/popup"
import { getPlacement, type Placement } from "@zag-js/popper"
import { addOrRemove } from "@zag-js/utils/array"
import { isEqual } from "@zag-js/utils/object"
import { trackAlignItemWithTrigger } from "./align-with-trigger"
import { collection } from "./select.collection"
import { focusWithoutScroll } from "./utils/focus"
import { SELECT_ALL_VALUE } from "./utils/select-all"
import * as dom from "./select.dom"
import type {
  CollectionItem,
  HighlightChangeReason,
  InitialHighlight,
  OpenChangeReason,
  SelectSchema,
  ValueChangeReason,
} from "./select.types"
import { createTypeahead } from "@zag-js/utils/search"

const { and, not, or } = createGuards<SelectSchema>()

// An item can open under the pointer, so only a deliberate drag or hold selects on release
const RELEASE_DELAY = 400
const RELEASE_DISTANCE = 8

const activeDescendantObserver = /* @__PURE__ */ createSharedMutationObserver({
  attributeFilter: ["data-activedescendant"],
})

export const machine = createMachine<SelectSchema>({
  props({ props }) {
    return {
      loopFocus: false,
      highlightOnHover: true,
      virtualFocus: true,
      modal: false,
      pageSize: 10,
      closeOnSelect: !props.multiple,
      popupType: "listbox",
      defaultValue: [],
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
      collection: props.collection ?? collection.empty(),
      positioning: {
        placement: "bottom-start",
        gutter: 8,
        ...props.positioning,
      },
    }
  },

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
                  selectedItemMap,
                })

          context.set("selectedItemMap", effective.nextSelectedItemMap)
          return prop("onValueChange")?.({
            value,
            items: proposed.selectedItems,
            reason: getValueChangeReason(getEvent()),
          })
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
            reason: getRefs().get("highlightReason"),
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
      scrollArrowVisibility: bindable<"none" | "top" | "bottom" | "both">(() => ({
        defaultValue: "none",
      })),
      aligned: bindable(() => ({
        defaultValue: false,
      })),
      inputFocused: bindable(() => ({
        defaultValue: false,
      })),
      alignStyles: bindable<Record<string, string> | null>(() => ({
        defaultValue: null,
      })),
    }
  },

  refs() {
    return {
      closeRequest: undefined,
      typeahead: createTypeahead(),
      highlightReason: undefined,
      openMethod: null,
      autoScrollTop: null,
      autoScrollBottom: null,
      realignWithTrigger: null,
      autoGrow: null,
      liveRegion: null,
      initialFocusFrame: AnimationFrame.create(),
      initialHighlight: null,
      triggerFocusFrame: AnimationFrame.create(),
      selectFrame: AnimationFrame.create(),
      focusFrame: AnimationFrame.create(),
      pressOrigin: null,
      triggerPointerType: null,
    }
  },

  computed: {
    hasSelectedItems: ({ context }) => context.get("value").length > 0,
    isMaxSelected: ({ context, prop }) => {
      const max = prop("maxSelected")
      return !!prop("multiple") && max != null && context.get("value").length >= max
    },
    isTypingAhead: ({ refs }) => refs.get("typeahead").typing(),
    isDisabled: ({ prop, context }) => !!prop("disabled") || !!context.get("fieldsetDisabled"),
    isInteractive: ({ prop, computed }) => !(computed("isDisabled") || prop("readOnly")),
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

  exit: ["cancelFrames", "resetTypeahead"],

  watch({ context, prop, track, action }) {
    track([() => context.get("value").toString()], () => {
      action(["syncSelectedItems", "syncInitialHighlight", "syncSelectElement", "dispatchChangeEvent"])
    })
    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
    track([() => context.get("highlightedValue")], () => {
      action(["syncHighlightedItem", "announceHighlightedItem", "focusHighlightedItem"])
    })
    track([() => prop("collection").toString()], () => {
      action(["syncCollection", "syncInitialHighlight", "realignWithTrigger"])
    })
  },

  on: {
    "HIGHLIGHTED_VALUE.SET": {
      actions: ["setHighlightedItem"],
    },
    "INPUT.FOCUS": {
      actions: ["setInputFocused"],
    },
    "ITEM.SELECT": {
      actions: ["selectItem"],
    },
    "ITEM.CLEAR": {
      actions: ["clearItem"],
    },
    "VALUE.SET": {
      actions: ["setSelectedItems", "restoreSelectElement"],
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
        "TRIGGER.POINTER_DOWN": [
          {
            guard: "isOpenControlled",
            actions: ["setPressOrigin", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setPressOrigin", "invokeOnOpen", "setInitialFocus", "highlightFirstSelectedItem"],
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
        "TRIGGER.POINTER_DOWN": [
          {
            guard: "isOpenControlled",
            actions: ["setPressOrigin", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setPressOrigin", "setInitialFocus", "invokeOnOpen", "highlightFirstSelectedItem"],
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
      exit: [
        "cleanupScrollArrows",
        "clearPlacementState",
        "clearInputFocused",
        "cancelInitialFocus",
        "clearPressOrigin",
        "clearInitialHighlight",
      ],
      effects: [
        "trackCloseRequest",
        "trackDismissableElement",
        "trackFocusVisible",
        "trackFocusRecovery",
        "computePlacement",
        "scrollToHighlightedItem",
        "trackScrollArrowVisibility",
        "trackLiveRegion",
        "trackPressRelease",
      ],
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
        "TRIGGER.POINTER_DOWN": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "focused",
            actions: ["invokeOnClose", "focusTriggerEl", "clearHighlightedItem"],
          },
        ],
        "PRESS.RELEASE": [
          {
            guard: and("hasReleasedItem", "isDeliberateRelease"),
            actions: ["clearPressOrigin", "clickReleasedItem"],
          },
          {
            actions: ["clearPressOrigin"],
          },
        ],
        "CONTENT.TAB": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose", "focusAdjacentTabbable"],
          },
          {
            target: "idle",
            actions: ["invokeOnClose", "clearHighlightedItem", "focusAdjacentTabbable"],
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
        "CONTENT.PAGE_DOWN": {
          actions: ["highlightNextPage"],
        },
        "CONTENT.PAGE_UP": {
          actions: ["highlightPrevPage"],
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
        "LIST.FOCUS": {
          actions: ["focusHighlightedItem"],
        },
        "ITEM.FOCUS": {
          actions: ["highlightFocusedItem"],
        },
        "ITEM.POINTER_LEAVE": {
          actions: ["unhighlightItem"],
        },
        "POSITIONING.SET": {
          actions: ["reposition"],
        },
        "SCROLL_ARROW.POINTER_MOVE": {
          actions: ["startAutoScroll"],
        },
        "SCROLL_ARROW.POINTER_LEAVE": {
          actions: ["stopAutoScroll"],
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
      isFirstItemHighlighted: (params) => params.context.get("highlightedValue") === navigate(params).first,
      isLastItemHighlighted: (params) => params.context.get("highlightedValue") === navigate(params).last,
      closeOnSelect: ({ prop, event }) => !!(event.closeOnSelect ?? prop("closeOnSelect")),
      restoreFocus: ({ event }) => restoreFocusFn(event),
      // guard assertions (for controlled mode)
      isOpenControlled: ({ prop }) => prop("open") !== undefined,
      isTriggerClickEvent: ({ event }) =>
        event.previousEvent?.type === "TRIGGER.CLICK" || event.previousEvent?.type === "TRIGGER.POINTER_DOWN",
      hasReleasedItem: ({ event }) => event.value != null,
      isDeliberateRelease: ({ refs, event, context }) => {
        const origin = refs.get("pressOrigin")
        if (!origin) return false
        if (event.time - origin.time >= RELEASE_DELAY) return true
        // The selected item is the one that opens under the pointer
        if (context.get("value").includes(event.value)) return false
        return Math.hypot(event.point.x - origin.x, event.point.y - origin.y) >= RELEASE_DISTANCE
      },
      isTriggerEnterEvent: ({ event }) => event.previousEvent?.type === "TRIGGER.ENTER",
      isTriggerArrowUpEvent: ({ event }) => event.previousEvent?.type === "TRIGGER.ARROW_UP",
      isTriggerArrowDownEvent: ({ event }) => event.previousEvent?.type === "TRIGGER.ARROW_DOWN",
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
      trackFormControlState({ context, scope, send }) {
        return trackFormControl(dom.getHiddenSelectEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            send({ type: "VALUE.SET", value: context.initial("value"), src: "form-reset" })
          },
        })
      },

      trackFocusRecovery({ scope, prop, context }) {
        return trackFocusRecovery(() => dom.getContentEl(scope), {
          getFallbackEls: () => {
            const itemEl = prop("virtualFocus") ? null : dom.getItemEl(scope, context.get("highlightedValue"))
            return [dom.getInputEl(scope), itemEl, dom.getListEl(scope)]
          },
        })
      },

      trackDismissableElement({ scope, send, prop, context, watchEffect }) {
        const contentEl = () => dom.getContentEl(scope)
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
            exclude: [dom.getTriggerEl(scope), dom.getClearTriggerEl(scope)],
            // read on each attempt, so a change while open applies
            dismissable: (details) => isDismissable(prop("dismissable"), details),
            closeWatcher: prop("dismissable") !== false,
            onDismiss(details) {
              const { reason } = details
              const restoreFocus = isDismissedFromOutside(details) ? !(details.focusable || details.contextmenu) : true
              send({ type: "CLOSE", src: reason, restoreFocus, focusVisible: reason === "escape-key" })
            },
          })
          return (reason: TeardownReason) => {
            stopDismissable(reason)
            unlockScroll?.()
          }
        })
      },

      computePlacement(params) {
        const { context, prop, scope, refs } = params
        const positioning = prop("positioning")
        context.set("currentPlacement", positioning.placement)

        // The list can't scroll until placement sets its max-height (alignment scrolls an aligned list itself)
        let scrolled = false
        const onPlacementChange = (placement: Placement) => {
          context.set("currentPlacement", placement)
          if (scrolled) return
          scrolled = true
          scrollToTop(params)
          setInteractionModality("virtual")
          scrollToHighlighted(params, true)
        }

        // A dialog popup holds other widgets (such as a filter input) around the list, so it never overlaps the trigger
        if (!prop("alignItemWithTrigger") || prop("popupType") === "dialog" || refs.get("openMethod") === "touch") {
          return getPlacement(
            () => dom.getTriggerEl(scope),
            () => dom.getPositionerEl(scope),
            { defer: true, ...positioning, onComplete: (data) => onPlacementChange(data.placement) },
          )
        }

        const tracker = trackAlignItemWithTrigger(scope, {
          dir: prop("dir"),
          positioning,
          onPlacementChange,
          onAligned(styles) {
            // hand the resolved styles to the connect layer rather than relying on the
            // imperative writes surviving; the re-render this triggers would otherwise
            // reapply the positioner style and undo them
            context.set("alignStyles", styles)
            context.set("aligned", true)
          },
        })

        refs.set("realignWithTrigger", tracker.realign)
        refs.set("autoGrow", tracker.autoGrow)
        return tracker.cleanup
      },

      trackScrollArrowVisibility({ context, scope }) {
        const exec = () => {
          const next = dom.computeScrollArrowVisibility(dom.getScrollEl(scope))
          context.set("scrollArrowVisibility", next)
        }

        const win = scope.getWin()
        const cleanups: VoidFunction[] = []

        // Defer listener attachment — listEl may not exist until React commits
        const cancelFrame = raf(() => {
          exec()
          const listEl = dom.getScrollEl(scope)
          if (!listEl) return
          cleanups.push(
            resizeObserverContentBox.observe(listEl, exec),
            addDomEvent(listEl, "scroll", exec, { passive: true }),
            addDomEvent(win, "resize", exec),
          )
        }, scope.getWin())

        return () => {
          cancelFrame()
          cleanups.forEach((fn) => fn())
        }
      },

      trackPressRelease({ refs, scope, send }) {
        if (!refs.get("pressOrigin")) return
        const doc = scope.getDoc()

        const onPointerUp = (event: PointerEvent) => {
          cleanup()
          const itemEl = dom.getEnabledItemElFromTarget(scope, getEventTarget(event))
          send({
            type: "PRESS.RELEASE",
            value: itemEl?.dataset.value ?? null,
            point: { x: event.clientX, y: event.clientY },
            time: event.timeStamp,
          })
        }

        const onPressEnd = () => {
          cleanup()
          refs.set("pressOrigin", null)
        }

        const cleanups = [
          addDomEvent(doc, "pointerup", onPointerUp, true),
          addDomEvent(doc, "pointerdown", onPressEnd, true),
          addDomEvent(doc, "pointercancel", onPressEnd, true),
        ]
        const cleanup = () => cleanups.forEach((fn) => fn())
        return cleanup
      },

      trackLiveRegion({ refs, scope }) {
        const liveRegion = createLiveRegion({
          level: "assertive",
          document: scope.getDoc(),
        })
        refs.set("liveRegion", liveRegion)
        return () => liveRegion.destroy()
      },

      scrollToHighlightedItem(params) {
        const { scope } = params
        const listEl = () => dom.getListEl(scope)
        return whenNode(
          listEl,
          (el) => activeDescendantObserver.observe(el, () => scrollToHighlighted(params, false)),
          { defer: true, getRootNode: scope.getRootNode },
        )
      },
    },

    actions: {
      resetTypeahead({ refs }) {
        refs.get("typeahead").reset()
      },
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

      toggleVisibility({ event, send, prop, refs }) {
        const isOpen = !!prop("open")
        send({
          type: isOpen ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
          // Something else can happen before the owner closes, like new results
          previousEvent: isOpen ? event : (refs.get("closeRequest") ?? event),
        })
      },

      highlightPreviousItem(params) {
        const { context, prop } = params
        const highlightedValue = context.get("highlightedValue")
        if (highlightedValue == null) return
        const value = navigate(params).prev(highlightedValue, !!prop("loopFocus"))
        if (value == null) return
        setHighlight(params, value, "keyboard")
      },

      highlightNextItem(params) {
        const { context, prop } = params
        const highlightedValue = context.get("highlightedValue")
        if (highlightedValue == null) return
        const value = navigate(params).next(highlightedValue, !!prop("loopFocus"))
        if (value == null) return
        setHighlight(params, value, "keyboard")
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

      highlightFirstItem(params) {
        setHighlight(params, navigate(params).first, "keyboard")
      },

      highlightLastItem(params) {
        setHighlight(params, navigate(params).last, "keyboard")
      },

      setInitialFocus({ prop, scope, refs }) {
        refs.get("initialFocusFrame").request(() => {
          const element = getInitialFocus({
            root: dom.getContentEl(scope),
            // Real focus: the list hands focus to the highlighted item
            getInitialEl: prop("initialFocusEl") ?? (prop("virtualFocus") ? undefined : () => dom.getListEl(scope)),
          })
          if (!element) return
          element.focus({ preventScroll: true })
        }, scope.getWin())
      },

      focusTriggerEl({ event, scope, refs, prop }) {
        const finalFocusEl = prop("finalFocusEl")
        if (!restoreFocusFn(event) || finalFocusEl === false) return
        const focusOptions = getReturnFocusOptions(event)
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getContentEl(scope), dom.getTriggerEl(scope)]
        refs.get("triggerFocusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const element = finalFocusEl?.() ?? dom.getTriggerEl(scope)
          element?.focus(focusOptions)
        }, scope.getWin())
      },

      setPressOrigin({ refs, event }) {
        refs.set("pressOrigin", event.point ? { ...event.point, time: event.time } : null)
      },

      clearPressOrigin({ refs }) {
        refs.set("pressOrigin", null)
      },

      clickReleasedItem({ send, event }) {
        send({ type: "ITEM.CLICK", src: "item-select", value: event.value })
      },

      focusAdjacentTabbable({ scope, event }) {
        const triggerEl = dom.getTriggerEl(scope)
        const exclude = dom.getPositionerEl(scope)
        const nextEl = getAdjacentTabbable(triggerEl, { exclude, backward: event.shiftKey }) ?? triggerEl
        nextEl?.focus({ preventScroll: true })
      },

      cancelInitialFocus({ refs }) {
        refs.get("initialFocusFrame").cancel()
      },

      cancelFrames({ refs }) {
        refs.get("initialFocusFrame").cancel()
        refs.get("triggerFocusFrame").cancel()
        refs.get("focusFrame").cancel()
        refs.get("selectFrame").cancel()
      },

      clearInitialHighlight({ refs }) {
        refs.set("initialHighlight", null)
      },

      selectHighlightedItem({ context, prop, event, refs }) {
        refs.set("initialHighlight", null)
        let value = event.value ?? context.get("highlightedValue")
        if (value === SELECT_ALL_VALUE) {
          const prev = context.get("value")
          const next = toggleSelectAll(prop("collection"), prev)
          if (exceedsMaxSelected(prev, next, prop("maxSelected"))) return
          context.set("value", next)
          return
        }
        if (value == null || !prop("collection").has(value)) return
        if (isOverMax(context.get("value"), value, prop)) return

        prop("onSelect")?.({ value })

        const nullable = prop("deselectable") && !prop("multiple") && context.get("value").includes(value)
        value = nullable ? null : value
        context.set("value", (prev) => {
          if (value == null) return []
          if (prop("multiple")) return addOrRemove(prev, value)
          return [value]
        })
      },

      highlightComputedFirstItem(params) {
        applyInitialHighlight(params, "first")
      },

      highlightComputedLastItem(params) {
        applyInitialHighlight(params, "last")
      },

      highlightFirstSelectedItem(params) {
        applyInitialHighlight(params, "selected")
      },

      // Re-applied when the value or the items change, until the user takes over
      syncInitialHighlight(params) {
        const rule = params.refs.get("initialHighlight")
        if (rule) applyInitialHighlight(params, rule)
      },

      highlightItem(params) {
        setHighlight(params, params.event.value, "pointer")
      },

      highlightFocusedItem(params) {
        const { context, event } = params
        // Echo of our own focus move
        if (context.get("highlightedValue") === event.value) return
        setHighlight(params, event.value, "focus")
      },

      focusHighlightedItem({ context, prop, scope, refs, state }) {
        if (prop("virtualFocus") || !state.hasTag("open")) return
        // The filter input owns focus
        if (dom.getInputEl(scope)) return
        const listEl = dom.getListEl(scope)
        const activeEl = scope.getActiveElement()
        // Leave focus that moved elsewhere; a removed item leaves it on the body
        if (activeEl && activeEl !== scope.getDoc().body && !contains(listEl, activeEl)) return
        const value = context.get("highlightedValue")
        if (value == null) return focusWithoutScroll(listEl)
        const itemEl = dom.getItemEl(scope, value)
        if (itemEl) return focusWithoutScroll(itemEl)
        // Virtualized item not mounted yet
        refs.get("focusFrame").request(() => {
          focusWithoutScroll(dom.getItemEl(scope, value) ?? listEl)
        }, scope.getWin())
      },

      unhighlightItem(params) {
        setHighlight(params, null, "pointer")
      },

      highlightMatchingItem(params) {
        const { context, prop, event, refs, scope } = params
        const value = prop("collection").findByText(refs.get("typeahead").type(event.key, scope.getWin()), {
          activeValue: context.get("highlightedValue"),
        })

        if (value == null) return
        setHighlight(params, value, "typeahead")
      },

      setHighlightedItem(params) {
        setHighlight(params, params.event.value, "script")
      },

      clearHighlightedItem({ context }) {
        context.set("highlightedValue", null)
      },

      setInputFocused({ context }) {
        context.set("inputFocused", true)
      },

      clearInputFocused({ context }) {
        context.set("inputFocused", false)
      },

      selectItem({ context, prop, event }) {
        if (isOverMax(context.get("value"), event.value, prop)) return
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
        const value = prop("collection").findByText(refs.get("typeahead").type(event.key, scope.getWin()), {
          activeValue: context.get("value")[0],
        })
        if (value == null) return
        context.set("value", [value])
      },

      cleanupScrollArrows({ context, refs }) {
        context.set("scrollArrowVisibility", "none")
        refs.get("autoScrollTop")?.stop()
        refs.get("autoScrollBottom")?.stop()
      },

      clearPlacementState({ context }) {
        context.set("currentPlacement", undefined)
        context.set("aligned", false)
        context.set("alignStyles", null)
      },

      startAutoScroll({ refs, scope, prop, event }) {
        const placement: "top" | "bottom" = event.placement
        const key = placement === "top" ? "autoScrollTop" : "autoScrollBottom"
        let handlers = refs.get(key)
        if (!handlers) {
          handlers = dom.createAutoScroll({
            placement,
            getScroller: () => dom.getScrollEl(scope),
            getItems: () => (prop("scrollToIndexFn") ? [] : dom.getItemEls(scope)),
            getWin: () => scope.getWin(),
            onStep: () => refs.get("autoGrow")?.(),
          })
          refs.set(key, handlers)
        }
        handlers.start()
      },

      stopAutoScroll({ refs, event }) {
        const key = event.placement === "top" ? "autoScrollTop" : "autoScrollBottom"
        refs.get(key)?.stop()
      },

      realignWithTrigger({ refs }) {
        refs.get("realignWithTrigger")?.()
      },

      invokeOnOpen({ prop, context, event }) {
        prop("onOpenChange")?.({ open: true, value: context.get("value"), reason: getOpenChangeReason(event) })
      },

      invokeOnClose({ prop, context, event, refs }) {
        refs.set("closeRequest", event)
        prop("onOpenChange")?.({ open: false, value: context.get("value"), reason: getOpenChangeReason(event) })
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

      // A controlled value can refuse a native pick
      restoreSelectElement({ action, refs, scope }) {
        refs.get("selectFrame").request(() => action(["syncSelectElement"]), scope.getWin())
      },

      syncCollection({ context, prop }) {
        const collection = prop("collection")

        const highlightedValue = context.get("highlightedValue")
        if (highlightedValue != null && !collection.has(highlightedValue)) {
          context.set("highlightedValue", null)
          context.set("highlightedItem", null)
        } else {
          const highlightedItem = collection.find(highlightedValue)
          if (highlightedItem) context.set("highlightedItem", highlightedItem)
        }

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

      announceHighlightedItem({ context, prop, refs, scope }) {
        const value = context.get("highlightedValue")
        if (value == null) {
          refs.get("liveRegion")?.clear()
          return
        }
        // Skip on non-Apple platforms when list is focused — activedescendant is announced natively.
        const listFocused = scope.isActiveElement(dom.getListEl(scope))
        if (listFocused && !isApple()) return
        const collection = prop("collection")
        const label = collection.stringifyItem(collection.find(value))
        if (!label) return
        const selected = context.get("value").includes(value)
        const formatter = prop("translations")?.itemAnnouncement
        const message = formatter ? formatter({ value, label, selected }) : selected ? `${label}, selected` : label
        refs.get("liveRegion")?.announce(message)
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

function getOpenChangeReason(event: SelectSchema["event"]) {
  return event.src as OpenChangeReason | undefined
}

function scrollToTop({ prop, scope }: Pick<Params<SelectSchema>, "prop" | "scope">) {
  const scrollToIndexFn = prop("scrollToIndexFn")
  if (scrollToIndexFn) {
    const firstValue = prop("collection").firstValue
    scrollToIndexFn({ index: 0, immediate: true, getElement: () => dom.getItemEl(scope, firstValue) })
  } else {
    dom.getScrollEl(scope)?.scrollTo(0, 0)
  }
}

function scrollToHighlighted(
  { context, prop, scope }: Pick<Params<SelectSchema>, "context" | "prop" | "scope">,
  immediate: boolean,
) {
  const highlightedValue = context.get("highlightedValue")
  if (highlightedValue == null) return

  // don't scroll into view if we're using the pointer (or null when focus-trap autofocuses)
  const modality = getInteractionModality()
  if (modality === "pointer") return

  const scrollEl = dom.getScrollEl(scope)

  // select-all isn't a virtualized row, so it scrolls like any element
  const scrollToIndexFn = prop("scrollToIndexFn")
  if (scrollToIndexFn && highlightedValue !== SELECT_ALL_VALUE) {
    const highlightedIndex = prop("collection").indexOf(highlightedValue)
    scrollToIndexFn?.({
      index: highlightedIndex,
      immediate,
      getElement: () => dom.getItemEl(scope, highlightedValue),
    })
    return
  }

  const itemEl = dom.getItemEl(scope, highlightedValue)
  // An option outside the scroller, like a fixed select-all, is always in view
  if (!itemEl || !scrollEl?.contains(itemEl)) return
  if (immediate) scrollIntoView(itemEl, { rootEl: scrollEl, block: "center" })
  else scrollToNearest(itemEl, { rootEl: scrollEl })
}

/** Moves the highlight and records why, for `onHighlightChange` */
function setHighlight(
  { context, refs }: Pick<Params<SelectSchema>, "context" | "refs">,
  value: string | null,
  reason: HighlightChangeReason,
) {
  refs.set("initialHighlight", null)
  refs.set("highlightReason", reason)
  context.set("highlightedValue", value)
  refs.set("highlightReason", undefined)
}

/** The first selected item that isn't disabled, or the item `rule` names when there is none */
function getInitialHighlight(params: Params<SelectSchema>, rule: InitialHighlight) {
  const { context, prop } = params
  const value = prop("collection").getFirstEnabledValue(context.get("value"))
  if (value != null || rule === "selected") return value
  return navigate(params)[rule]
}

/** Highlights the item `rule` picks and keeps `rule` until the user moves the highlight, selects or closes */
function applyInitialHighlight(params: Params<SelectSchema>, rule: InitialHighlight) {
  params.refs.set("initialHighlight", rule)
  const value = getInitialHighlight(params, rule)
  if (value != null) params.context.set("highlightedValue", value)
}

function getValueChangeReason(event: SelectSchema["event"]) {
  return (event.previousEvent ?? event).src as ValueChangeReason | undefined
}

function restoreFocusFn(event: Record<string, any>) {
  const v = event.restoreFocus ?? event.previousEvent?.restoreFocus
  return v == null || !!v
}

function getReturnFocusOptions(event: Record<string, any>): FocusOptions {
  const focusVisible = event.focusVisible ?? event.previousEvent?.focusVisible
  return focusVisible == null ? { preventScroll: true } : { preventScroll: true, focusVisible }
}

/** Keyboard order: select-all (when rendered), then the items */
function navigate({ prop, scope }: Pick<Params<SelectSchema>, "prop" | "scope">) {
  const hasSelectAll = prop("multiple") && dom.isShown(dom.getSelectAllEl(scope))
  return createListNavigation(prop("collection"), { before: hasSelectAll ? [SELECT_ALL_VALUE] : [] })
}

/** Whether selecting `value` would add past `maxSelected` */
function isOverMax(prev: string[], value: string, prop: Params<SelectSchema>["prop"]) {
  if (!prop("multiple")) return false
  return exceedsMaxSelected(prev, addOrRemove(prev, value), prop("maxSelected"))
}
