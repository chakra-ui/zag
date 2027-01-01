import { createGuards, createMachine, type Params, type Transition } from "@zag-js/core"
import { isDismissable, type LayerSnapshot } from "@zag-js/dom-query/dismissable"
import { trackPopup } from "@zag-js/dom-query/popup"
import {
  addDomEvent,
  addGlobalEvent,
  AnimationFrame,
  clickIfLink,
  contains,
  getModifierKeys,
  getPopupActivationDirection,
  getWindow,
  isAnchorElement,
  isDownloadingEvent,
  isEditableElement,
  isFocusOutside,
  isOpeningInNewTab,
  isWebKit,
  raf,
  waitForAnimationEnd,
  whenNode,
  startTimeout,
} from "@zag-js/dom-query"
import { getAdjacentTabbable, getInitialFocus } from "@zag-js/dom-query/tabbable"
import { createSharedMutationObserver, resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import { scrollToNearest } from "@zag-js/dom-query/scroll"
import { trackLongPress } from "@zag-js/dom-query/press"
import { getInteractionModality, setInteractionModality, trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import { getPlacement, getPlacementSide, type Placement } from "@zag-js/popper"
import { getElementPolygon, isPointInPolygon, type Point } from "@zag-js/utils/geometry"
import { isEqual } from "@zag-js/utils/object"
import { parts } from "./menu.anatomy"
import * as dom from "./menu.dom"
import { getViewportSizeStyle } from "./menu.style"
import type { MenuSchema, OpenChangeReason, ViewportSize } from "./menu.types"
import type { PopupActivationDirection } from "@zag-js/types"
import {
  closeRootMenu,
  getAdjacentValue,
  getEdgeValue,
  getPageValue,
  hasItemValue,
  isTreeDismissable,
  focusWithoutScroll,
  isWithinPolygon,
  resolveItemId,
  setParentRoutingLock,
  unlockParentAfterChildClose,
  unlockParentOnSubmenuClose,
} from "./menu.utils"
import { createTypeahead } from "@zag-js/utils/search"

const { not, and, or } = createGuards<MenuSchema>()

const keyboardEvents = new Set([
  "ARROW_UP",
  "ARROW_DOWN",
  "ARROW_LEFT",
  "ARROW_RIGHT",
  "HOME",
  "END",
  "PAGE_UP",
  "PAGE_DOWN",
  "TYPEAHEAD",
  "ENTER",
  "INPUT.NAVIGATE",
])
const pointerEvents = new Set(["ITEM_POINTERMOVE", "ITEM_POINTERLEAVE", "ITEM_POINTERDOWN", "ITEM_CLICK"])

function getOpenChangeReason(event: MenuSchema["event"]) {
  return event.src as OpenChangeReason | undefined
}

function getHighlightReason(event: { type: string; previousEvent?: any } | undefined) {
  const type = event?.type === "CONTROLLED.OPEN" ? event.previousEvent?.type : event?.type
  if (keyboardEvents.has(type)) return "keyboard"
  if (pointerEvents.has(type)) return "pointer"
  if (type === "ITEM_FOCUS") return "focus"
  return "script"
}

type FocusSource = "hover" | "touch" | "pointer" | "other"

// How the menu came to be focused: opened by hovering a submenu trigger, opened by a touch or pen
// press, or moved over by the pointer.
function getFocusSource(event: { type: string; pointerType?: string; previousEvent?: any }): FocusSource {
  const evt = event.type === "CONTROLLED.OPEN" && event.previousEvent ? event.previousEvent : event
  if (evt.type === "DELAY.OPEN") return "hover"
  if (evt.pointerType === "touch" || evt.pointerType === "pen") return "touch"
  if (evt.type === "ITEM_POINTERMOVE") return "pointer"
  return "other"
}

// `OPEN`/`CLOSE` come from `api.setOpen`. They are declared per state rather than at the root so each
// state says whether it has anything to open or close, the same way `CONTROLLED.OPEN`/`CONTROLLED.CLOSE` are.
const openTransitions: Transition<MenuSchema>[] = [
  {
    guard: "isOpenControlled",
    actions: ["setTriggerValue", "invokeOnOpen"],
  },
  {
    target: "open",
    actions: ["setTriggerValue", "invokeOnOpen"],
  },
]

const closeTransitions: Transition<MenuSchema>[] = [
  {
    guard: "isOpenControlled",
    actions: ["invokeOnClose", "releaseParentRoutingLock"],
  },
  {
    target: "closed",
    actions: ["invokeOnClose", "releaseParentRoutingLock", "focusTrigger"],
  },
]

// The parent's `open` is still false before it confirms an open, so cancelling needs no confirmation
const cancelOpenTransition: Transition<MenuSchema> = {
  target: "closed",
  actions: ["invokeOnClose", "releaseParentRoutingLock", "focusTrigger"],
}

const activeDescendantObserver = /* @__PURE__ */ createSharedMutationObserver({
  attributeFilter: ["aria-activedescendant"],
})

const listObserver = /* @__PURE__ */ createSharedMutationObserver({ childList: true, subtree: true })

export const machine = createMachine<MenuSchema>({
  props({ props }) {
    return {
      closeOnSelect: true,
      typeahead: true,
      virtualFocus: true,
      popupType: "menu",
      loopFocus: false,
      highlightOnHover: true,
      pageSize: 10,
      navigate(details) {
        clickIfLink(details.node, details.modifiers)
      },
      ...props,
      positioning: {
        placement: "bottom-start",
        gutter: 8,
        ...props.positioning,
      },
    }
  },
  initialState({ prop }) {
    const open = prop("open") || prop("defaultOpen")
    return open ? "open" : "idle"
  },

  context({ bindable, prop, scope, getEvent }) {
    return {
      layer: bindable<LayerSnapshot | null>(() => ({
        defaultValue: null,
      })),
      highlightedValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultHighlightedValue") || null,
        value: prop("highlightedValue"),
        onChange(value) {
          prop("onHighlightChange")?.({ highlightedValue: value, reason: getHighlightReason(getEvent()) })
        },
      })),
      lastHighlightedValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      isWebKit: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      currentPlacement: bindable<Placement | undefined>(() => ({
        defaultValue: undefined,
      })),
      intentPolygon: bindable<Point[] | null>(() => ({
        defaultValue: null,
      })),
      anchorPoint: bindable<Point | null>(() => ({
        defaultValue: null,
        hash(value) {
          return `x: ${value?.x}, y: ${value?.y}`
        },
      })),
      isSubmenu: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      triggerValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultTriggerValue") ?? null,
        value: prop("triggerValue"),
        onChange(value) {
          const onTriggerValueChange = prop("onTriggerValueChange")
          if (!onTriggerValueChange) return
          const triggerElement = dom.getActiveTriggerEl(scope, value)
          onTriggerValueChange({ value, triggerElement })
        },
      })),
      pointerRoutingMode: bindable<"interactive" | "locked">(() => ({
        defaultValue: "interactive",
      })),
      instant: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      activationDirection: bindable<PopupActivationDirection | null>(() => ({ defaultValue: null })),
      previousTriggerValue: bindable<string | null>(() => ({ defaultValue: null })),
      transitioning: bindable<boolean>(() => ({ defaultValue: false })),
      viewportRendered: bindable<boolean>(() => ({ defaultValue: false })),
      viewportSize: bindable<ViewportSize | null>(() => ({ defaultValue: null })),
    }
  },

  refs() {
    return {
      closeRequest: undefined,
      parent: null,
      children: {},
      pointerRoutingLocked: false,
      typeaheadState: createTypeahead(),
      positioningOverride: {},
      menubarCloseReason: null,
      pointerType: null,
      focusMenuFrame: AnimationFrame.create(),
      focusItemFrame: AnimationFrame.create(),
      returnFocusFrame: AnimationFrame.create(),
      returnFocusEl: null,
      autoHighlightFrame: AnimationFrame.create(),
      syncHighlightFrame: AnimationFrame.create(),
      cancelEdgeHighlight: null,
      cancelTriggerSwitch: null,
      awaitingViewportSize: false,
      longPress: null,
    }
  },

  computed: {
    isRtl: ({ prop }) => prop("dir") === "rtl",
    isTypingAhead: ({ refs }) => refs.get("typeaheadState").typing(),
    highlightedId: ({ context, scope, refs }) =>
      resolveItemId(refs.get("children"), context.get("highlightedValue"), scope),
    isInMenubar: ({ prop }) => prop("menubar") != null,
    menubarDisabled: ({ prop }) => prop("menubar")?.disabled ?? false,
  },

  entry: ["setIsWebKit"],
  exit: [
    "cancelFocusMenu",
    "cancelFocusItem",
    "cancelHighlightFrames",
    "cancelReturnFocus",
    "focusParentIfOrphaned",
    "endTriggerSwitch",
    "resetTypeahead",
  ],
  effects: ["trackMenubarOpenRequest"],

  watch({ track, action, context, prop }) {
    track([() => context.get("isSubmenu")], () => {
      action(["setSubmenuPlacement"])
    })
    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
    track([() => context.get("highlightedValue")], () => {
      action(["focusHighlightedItem"])
    })
  },

  on: {
    "TRIGGER_VALUE.SET": {
      actions: ["setTriggerValue", "setAnchorPoint", "reposition", "focusMenu"],
    },
    "PARENT.SET": {
      actions: ["setParentMenu"],
    },
    "CHILD.SET": {
      actions: ["setChildMenu"],
    },
    "CHILD.REMOVE": {
      actions: ["removeChildMenu"],
    },
    OPEN_AUTOFOCUS: [
      {
        guard: "isOpenControlled",
        actions: ["setTriggerValue", "invokeOnOpen"],
      },
      {
        // internal: true,
        target: "open",
        actions: ["setTriggerValue", "highlightFirstItem", "invokeOnOpen"],
      },
    ],
    "HIGHLIGHTED.RESTORE": {
      actions: ["restoreHighlightedItem"],
    },
    "HIGHLIGHTED.SET": {
      actions: ["setHighlightedItem"],
    },
    "HIGHLIGHTED.SUGGEST": {
      actions: ["suggestHighlightedItem"],
    },
    CONTENT_FOCUS: {
      actions: ["focusHighlightedItem"],
    },
    ITEM_FOCUS: {
      actions: ["highlightFocusedItem"],
    },
  },

  states: {
    idle: {
      tags: ["closed"],
      on: {
        "CONTROLLED.OPEN": {
          target: "open",
        },
        "CONTROLLED.CLOSE": {
          target: "closed",
        },
        OPEN: openTransitions,
        CONTEXT_MENU_START: {
          target: "opening:contextmenu",
          actions: ["clearPosition", "setAnchorPoint", "setReturnFocusEl", "setTriggerValue", "setLongPress"],
        },
        CONTEXT_MENU: [
          {
            guard: "isOpenControlled",
            actions: ["clearPosition", "setAnchorPoint", "setReturnFocusEl", "setTriggerValue", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: [
              "clearPosition",
              "setAnchorPoint",
              "setReturnFocusEl",
              "setTriggerValue",
              "highlightFirstItemFromKeyboard",
              "invokeOnOpen",
            ],
          },
        ],
        TRIGGER_CLICK: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen", "setTriggerValue"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen", "setTriggerValue"],
          },
        ],
        TRIGGER_FOCUS: {
          guard: not("isSubmenu"),
          target: "closed",
        },
        TRIGGER_POINTERMOVE: {
          guard: "isSubmenu",
          target: "opening",
        },
      },
    },

    "opening:contextmenu": {
      tags: ["closed"],
      effects: ["trackLongPress"],
      on: {
        OPEN: openTransitions,
        CLOSE: cancelOpenTransition,
        "CONTROLLED.OPEN": { target: "open" },
        "CONTROLLED.CLOSE": { target: "closed", actions: ["focusTrigger"] },
        CONTEXT_MENU_CANCEL: cancelOpenTransition,
        "LONG_PRESS.OPEN": [
          {
            guard: "isOpenControlled",
            target: "opening:requested",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen"],
          },
        ],
      },
    },

    opening: {
      tags: ["closed"],
      effects: ["waitForOpenDelay"],
      on: {
        OPEN: openTransitions,
        CLOSE: cancelOpenTransition,
        "CONTROLLED.OPEN": {
          target: "open",
        },
        "CONTROLLED.CLOSE": {
          target: "closed",
          actions: ["focusTrigger"],
        },
        TRIGGER_POINTERLEAVE: cancelOpenTransition,
        "DELAY.OPEN": [
          {
            guard: "isOpenControlled",
            target: "opening:requested",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen"],
          },
        ],
      },
    },

    // Controlled open was requested; ignore pointer events until the parent confirms
    "opening:requested": {
      tags: ["closed"],
      on: {
        CLOSE: cancelOpenTransition,
        "CONTROLLED.OPEN": { target: "open", actions: ["reposition"] },
        "CONTROLLED.CLOSE": { target: "closed", actions: ["focusTrigger"] },
      },
    },

    closing: {
      tags: ["open"],
      effects: ["trackCloseRequest", "trackPointerMove", "trackInteractOutside", "waitForCloseDelay"],
      on: {
        OPEN: openTransitions,
        CLOSE: closeTransitions,
        "CONTROLLED.OPEN": {
          target: "open",
        },
        "CONTROLLED.CLOSE": {
          target: "closed",
          actions: ["focusParentMenu", "restoreParentHighlightedItem"],
        },
        // don't invoke on open here since the menu is still open (we're only keeping it open)
        MENU_POINTERENTER: {
          target: "open",
          actions: ["clearIntentPolygon"],
        },
        POINTER_MOVED_AWAY_FROM_SUBMENU: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose", "releaseParentRoutingLock"],
          },
          {
            target: "closed",
            actions: ["focusParentMenu", "restoreParentHighlightedItem", "invokeOnClose", "releaseParentRoutingLock"],
          },
        ],
        "DELAY.CLOSE": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose", "releaseParentRoutingLock"],
          },
          {
            target: "closed",
            actions: ["focusParentMenu", "restoreParentHighlightedItem", "invokeOnClose", "releaseParentRoutingLock"],
          },
        ],
      },
    },

    closed: {
      tags: ["closed"],
      entry: [
        "setInstant",
        "clearHighlightedItem",
        "unlockParentOnClose",
        "clearAnchorPoint",
        "clearReturnFocusEl",
        "dispatchMenubarClose",
        "endTriggerSwitch",
        "clearActivationDirection",
      ],
      exit: ["cancelReturnFocus"],
      on: {
        OPEN: openTransitions,
        "CONTROLLED.OPEN": [
          {
            guard: or("isOpenAutoFocusEvent", "isArrowDownEvent"),
            target: "open",
            actions: ["highlightFirstItem"],
          },
          {
            guard: "isArrowUpEvent",
            target: "open",
            actions: ["highlightLastItem"],
          },
          {
            target: "open",
          },
        ],
        CONTEXT_MENU_START: {
          target: "opening:contextmenu",
          actions: ["clearPosition", "setAnchorPoint", "setReturnFocusEl", "setTriggerValue", "setLongPress"],
        },
        CONTEXT_MENU: [
          {
            guard: "isOpenControlled",
            actions: ["clearPosition", "setAnchorPoint", "setReturnFocusEl", "setTriggerValue", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: [
              "clearPosition",
              "setAnchorPoint",
              "setReturnFocusEl",
              "setTriggerValue",
              "highlightFirstItemFromKeyboard",
              "invokeOnOpen",
            ],
          },
        ],
        TRIGGER_CLICK: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen", "setTriggerValue"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen", "setTriggerValue"],
          },
        ],
        TRIGGER_POINTERMOVE: {
          guard: "isTriggerItem",
          target: "opening",
        },
        TRIGGER_BLUR: { target: "idle" },
        ARROW_DOWN: [
          {
            guard: "isOpenControlled",
            actions: ["setTriggerValue", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setTriggerValue", "highlightFirstItem", "invokeOnOpen"],
          },
        ],
        ARROW_UP: [
          {
            guard: "isOpenControlled",
            actions: ["setTriggerValue", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setTriggerValue", "highlightLastItem", "invokeOnOpen"],
          },
        ],
      },
    },

    open: {
      tags: ["open"],
      effects: [
        "trackCloseRequest",
        "trackInteractOutside",
        "trackFocusVisible",
        "trackPositioning",
        "trackViewportSize",
        "scrollToHighlightedItem",
        "trackMenubarSiblings",
        "trackItemsChange",
      ],
      entry: [
        "setInstant",
        "focusMenu",
        "unlockParentOnOpen",
        "dispatchMenubarOpen",
        "highlightFirstIfAlways",
        "warnIfFilterInputNotDialog",
        "warnIfListMissing",
      ],
      exit: ["cancelFocusMenu", "cancelHighlightFrames"],
      on: {
        CLOSE: closeTransitions,
        "CONTROLLED.CLOSE": [
          {
            target: "closed",
            guard: "isArrowLeftEvent",
            actions: ["focusParentMenu"],
          },
          {
            target: "closed",
            actions: ["focusTrigger"],
          },
        ],
        TRIGGER_CLICK: [
          {
            guard: and(not("isTriggerItem"), "isOpenControlled"),
            actions: ["invokeOnClose", "releaseParentRoutingLock"],
          },
          {
            guard: not("isTriggerItem"),
            target: "closed",
            actions: ["invokeOnClose", "releaseParentRoutingLock", "focusTrigger"],
          },
        ],
        CONTEXT_MENU: {
          actions: ["setAnchorPoint", "setTriggerValue", "reposition", "highlightFirstItemFromKeyboard", "focusMenu"],
        },
        ARROW_UP: {
          actions: ["highlightPrevItem", "closeUnhighlightedSubmenus", "focusMenu"],
        },
        ARROW_DOWN: {
          actions: ["highlightNextItem", "closeUnhighlightedSubmenus", "focusMenu"],
        },
        ARROW_LEFT: [
          {
            guard: and("isSubmenu", "isOpenControlled"),
            actions: ["invokeOnClose", "releaseParentRoutingLock"],
          },
          {
            guard: "isSubmenu",
            target: "closed",
            actions: ["focusParentMenu", "invokeOnClose", "releaseParentRoutingLock"],
          },
        ],
        HOME: {
          actions: ["highlightFirstItem", "closeUnhighlightedSubmenus", "focusMenu"],
        },
        END: {
          actions: ["highlightLastItem", "closeUnhighlightedSubmenus", "focusMenu"],
        },
        PAGE_DOWN: {
          actions: ["highlightNextPage", "closeUnhighlightedSubmenus", "focusMenu"],
        },
        PAGE_UP: {
          actions: ["highlightPrevPage", "closeUnhighlightedSubmenus", "focusMenu"],
        },
        ARROW_RIGHT: {
          guard: "isTriggerItemHighlighted",
          actions: ["openSubmenu"],
        },
        ENTER: [
          {
            guard: "isTriggerItemHighlighted",
            actions: ["openSubmenu"],
          },
          {
            actions: ["clickHighlightedItem"],
          },
        ],
        ITEM_POINTERMOVE: [
          {
            guard: and(not("highlightOnHover"), not("isPointerRoutingLocked")),
            actions: ["focusMenu", "closeSiblingMenus"],
          },
          {
            guard: not("highlightOnHover"),
            actions: ["closeSiblingMenus"],
          },
          {
            guard: not("isPointerRoutingLocked"),
            actions: ["setHighlightedItem", "focusMenu", "closeSiblingMenus"],
          },
          {
            actions: ["setLastHighlightedItem", "closeSiblingMenus"],
          },
        ],
        ITEM_POINTERLEAVE: {
          guard: and(
            "highlightOnHover",
            not("isPointerRoutingLocked"),
            not("isTriggerItem"),
            not("isAutoHighlightAlways"),
          ),
          actions: ["clearHighlightedItem"],
        },
        "INPUT.NAVIGATE": {
          actions: ["navigateFromInput"],
        },
        "INPUT.CHANGE": {
          actions: ["syncInputHighlight"],
        },
        "ITEMS.MUTATE": {
          actions: ["syncInputHighlight"],
        },
        TAB: {
          actions: ["closeTreeAndTab"],
        },
        ITEM_CLICK: [
          // == grouped ==
          {
            guard: and(
              not("isTriggerItemHighlighted"),
              not("isHighlightedItemEditable"),
              "closeOnSelect",
              "isOpenControlled",
            ),
            actions: ["invokeOnSelect", "setOptionState", "closeRootMenu", "invokeOnClose", "releaseParentRoutingLock"],
          },
          {
            guard: and(not("isTriggerItemHighlighted"), not("isHighlightedItemEditable"), "closeOnSelect"),
            target: "closed",
            actions: [
              "invokeOnSelect",
              "setOptionState",
              "closeRootMenu",
              "invokeOnClose",
              "releaseParentRoutingLock",
              "focusTrigger",
            ],
          },
          //
          {
            guard: and(not("isTriggerItemHighlighted"), not("isHighlightedItemEditable")),
            actions: ["invokeOnSelect", "setOptionState"],
          },
          { actions: ["setHighlightedItem"] },
        ],
        TRIGGER_POINTERMOVE: {
          guard: "isTriggerItem",
          actions: ["setIntentPolygon"],
        },
        TRIGGER_POINTERLEAVE: {
          target: "closing",
          actions: ["setIntentPolygon"],
        },
        ITEM_POINTERDOWN: {
          actions: ["setHighlightedItem"],
        },
        TYPEAHEAD: {
          actions: ["highlightMatchedItem", "closeUnhighlightedSubmenus"],
        },
        FOCUS_MENU: {
          actions: ["focusMenu"],
        },
        // ArrowRight into a submenu the pointer opened
        OPEN_AUTOFOCUS: {
          actions: ["highlightFirstItem", "focusMenu"],
        },
        "POSITIONING.SET": {
          actions: ["reposition"],
        },
        "TRIGGER_VALUE.SET": {
          guard: "isNewTriggerValue",
          actions: [
            "setActivationDirection",
            "setPreviousTriggerValue",
            "setTriggerValue",
            "clearHighlightForNewContent",
            "startTriggerSwitch",
            "setAnchorPoint",
            "reposition",
            "focusMenu",
          ],
        },
        "TRIGGER_SWITCH.END": {
          actions: ["endTriggerSwitch"],
        },
      },
    },
  },

  implementations: {
    guards: {
      isNewTriggerValue: ({ context, event }) => event.value != null && event.value !== context.get("triggerValue"),
      closeOnSelect: ({ prop, event }) => !!(event?.closeOnSelect ?? prop("closeOnSelect")),
      // whether the trigger is also a menu item. menubar triggers look the same in the DOM,
      // but must toggle closed on click
      isTriggerItem: ({ event, computed }) => !computed("isInMenubar") && dom.isTriggerItem(event.target),
      // whether the trigger item is the active item
      isTriggerItemHighlighted: ({ event, scope, context }) => {
        const target = (event.target ??
          dom.getItemEl(scope, context.get("highlightedValue"), context.get("triggerValue"))) as HTMLElement | null
        return !!target?.hasAttribute("data-controls")
      },
      isSubmenu: ({ context }) => context.get("isSubmenu"),
      isAutoHighlightAlways: ({ prop }) => prop("autoHighlight") === "always",
      isPointerRoutingLocked: ({ refs }) => refs.get("pointerRoutingLocked"),
      highlightOnHover: ({ prop }) => !!prop("highlightOnHover"),
      isHighlightedItemEditable: ({ scope, context }) =>
        isEditableElement(dom.getItemEl(scope, context.get("highlightedValue"), context.get("triggerValue"))),
      // guard assertions (for controlled mode)
      isOpenControlled: ({ prop }) => prop("open") !== undefined,
      isArrowLeftEvent: ({ event }) => event.previousEvent?.type === "ARROW_LEFT",
      isArrowUpEvent: ({ event }) => event.previousEvent?.type === "ARROW_UP",
      isArrowDownEvent: ({ event }) => event.previousEvent?.type === "ARROW_DOWN",
      isOpenAutoFocusEvent: ({ event }) => event.previousEvent?.type === "OPEN_AUTOFOCUS",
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

      // Open this menu when the menubar requests it (keyboard switch to a sibling menu).
      trackMenubarOpenRequest({ scope, prop, send }) {
        const menubarEl = dom.getMenubarEl(scope, prop("menubar")?.rootId)
        if (!menubarEl) return
        const triggerId = dom.getTriggerId(scope)
        return addGlobalEvent(menubarEl, "menubar:open-request", (event: any) => {
          if (event.detail?.triggerId === triggerId) send({ type: "OPEN", instant: true, src: "arrow-key" })
        })
      },
      // When coordinated by a menubar, close this menu if a sibling menu opens.
      // The consumer re-renders the filtered items, sometimes without a keystroke (async results, a clear button),
      // so the highlight is re-synced whenever the items change
      trackItemsChange({ scope, send, context }) {
        let stopObserving: VoidFunction | undefined
        const frame = raf(() => {
          const listEl = dom.getListEl(scope, dom.getContentEl(scope, context.get("triggerValue")))
          if (!listEl || !dom.getInputEl(scope)) return
          stopObserving = listObserver.observe(listEl, () => send({ type: "ITEMS.MUTATE" }))
        }, scope.getWin())
        return () => {
          frame()
          stopObserving?.()
        }
      },
      trackMenubarSiblings({ scope, prop, send, refs }) {
        const menubarEl = dom.getMenubarEl(scope, prop("menubar")?.rootId)
        if (!menubarEl) return
        return addGlobalEvent(menubarEl, "menu:open", (event: any) => {
          if (event.detail?.menuId === scope.id) return
          refs.set("menubarCloseReason", "sibling-open")
          // Don't restore focus to this trigger — the sibling menu takes focus. Restoring
          // here would refocus this trigger and reset the menubar's active value.
          send({
            type: "CLOSE",
            src: "sibling-open",
            restoreFocus: false,
            instant: true,
          })
        })
      },
      waitForOpenDelay({ send, scope }) {
        return startTimeout({
          delay: 200,
          fn: () => send({ type: "DELAY.OPEN", src: "trigger-hover" }),
          win: scope.getWin(),
        })
      },
      waitForCloseDelay({ send, scope }) {
        return startTimeout({
          delay: 100,
          fn: () => send({ type: "DELAY.CLOSE", src: "trigger-hover" }),
          win: scope.getWin(),
        })
      },
      trackLongPress({ scope, context, refs, send }) {
        const press = refs.get("longPress")
        const startPoint = context.get("anchorPoint")
        if (!press || !startPoint) return

        // opening ends the effect, so a press that reaches onEnd was never held
        return trackLongPress(scope.getDoc(), {
          startPoint,
          pointerId: press.pointerId,
          target: press.target,
          delay: 700,
          onHold() {
            send({ type: "LONG_PRESS.OPEN", src: "context-menu" })
          },
          onEnd() {
            send({ type: "CONTEXT_MENU_CANCEL", src: "context-menu" })
          },
        })
      },
      trackFocusVisible({ scope }) {
        return trackFocusVisible({ root: scope.getRootNode?.() })
      },
      trackPositioning({ context, prop, scope, refs, action, watchEffect }) {
        // context menus anchor to the pointer, positioned once the content can be measured
        const hasContextTrigger = dom.getContextTriggerEl(scope) || dom.getContextTriggerEls(scope).length > 0
        if (hasContextTrigger) {
          action(["reposition"])
          return
        }
        const positioning = {
          ...prop("positioning"),
          ...refs.get("positioningOverride"),
        }
        context.set("currentPlacement", positioning.placement!)
        return watchEffect([() => context.get("triggerValue")], () => {
          const triggerValue = context.get("triggerValue")
          const getPositionerEl = () => dom.getPositionerEl(scope)
          const getTriggerEl = () => dom.getActiveTriggerEl(scope, triggerValue)
          return getPlacement(getTriggerEl, getPositionerEl, {
            getArrowElement: () => dom.getArrowEl(scope),
            ...positioning,
            updatePosition(data) {
              if (refs.get("awaitingViewportSize")) return
              return positioning.updatePosition ? positioning.updatePosition(data) : data.updatePosition()
            },
            defer: true,
            onComplete(data) {
              context.set("currentPlacement", data.placement)
            },
          })
        })
      },
      trackViewportSize(params) {
        const { context, scope, watchEffect } = params
        return watchEffect([() => context.get("triggerValue")], () => {
          const frame = AnimationFrame.create()
          const stopObserving = raf(() => {
            const contentEl = dom.getContentEl(scope, context.get("triggerValue"))
            const viewportRendered = !!dom.getViewportEl(scope)
            context.set("viewportRendered", viewportRendered)
            if (!viewportRendered || !contentEl) return

            return resizeObserverBorderBox.observe(contentEl, (entry) => {
              const [{ inlineSize, blockSize }] = entry.borderBoxSize
              frame.request(() => setViewportSize(params, { width: inlineSize, height: blockSize }), scope.getWin())
            })
          }, scope.getWin())
          return () => {
            stopObserving()
            frame.cancel()
          }
        })
      },
      trackInteractOutside({ refs, scope, prop, context, send, watchEffect }) {
        const getLayerEl = () => dom.getLayerEl(scope, context.get("triggerValue"))

        // Helper to check if target is within any context trigger
        const isWithinAnyContextTrigger = (target: EventTarget | null) => {
          return dom.getContextTriggerEls(scope).some((el) => contains(el, target as Element | null))
        }

        return watchEffect([() => prop("modal")], () => {
          const modal = prop("modal") && !refs.get("parent") && !prop("menubar") ? "pointer" : false

          return trackPopup(
            () => dom.getContentEl(scope, context.get("triggerValue")),
            () => ({
              type: "menu",
              modal,
              id: scope.id,
              parentId: prop("parentId"),
              manageFocus: false,
              // menubar menus open while a sibling is still registered, so group them to avoid nesting
              group: prop("menubar")?.rootId,
              onLayerChange(layer) {
                context.set("layer", layer)
              },
              getRootNode: scope.getRootNode,
              getLayerEl,
              // the opener decides the owner layer, so a context menu opened outside an open menu isn't closed with it
              getOpeningElement: () => {
                const triggerValue = context.get("triggerValue")
                return dom.getActiveTriggerEl(scope, triggerValue) ?? dom.getActiveContextTriggerEl(scope, triggerValue)
              },
              getTriggerEls: () => [dom.getTriggerEl(scope), ...dom.getTriggerEls(scope)],
              persistentElements: prop("persistentElements"),
              getFocusFallbackEls: () => {
                const itemEl = prop("virtualFocus")
                  ? null
                  : dom.getItemEl(scope, context.get("highlightedValue"), context.get("triggerValue"))
                return [dom.getInputEl(scope), itemEl]
              },
              // a submenu is the topmost layer, so Back steps out one level at a time
              closeWatcher: prop("dismissable") !== false,
              dismissable(details) {
                if (!isDismissable(prop("dismissable"), details)) return false
                const { reason, target } = details
                if (reason === "focus-outside") {
                  return !isWithinAnyContextTrigger(target) && !dom.isTargetWithinMenuTree(target, refs.get("children"))
                }
                // a right-click on a context trigger reopens the menu there instead
                if (reason === "interact-outside") return !(details.contextmenu && isWithinAnyContextTrigger(target))
                return true
              },
              onDismiss(details) {
                const { reason, target } = details
                if (reason === "escape-key" && context.get("isSubmenu")) {
                  // Escape from a submenu's filter input steps back to the parent, which keeps its own query
                  if (isEditableElement(target)) send({ type: "ARROW_LEFT", src: "escape-key" })
                  // closing the root closes every menu above, so each of them decides too
                  else if (isTreeDismissable(refs.get("parent"), details)) {
                    closeRootMenu({ parent: refs.get("parent"), src: "escape-key" })
                  }
                  return
                }
                if (reason === "escape-key") closeRootMenu({ parent: refs.get("parent"), src: "escape-key" })
                const restoreFocus = reason === "interact-outside" ? !details.focusable : true
                send({ type: "CLOSE", src: reason, restoreFocus, pointer: reason === "interact-outside" })
              },
            }),
          )
        })
      },
      trackPointerMove({ context, scope, send, refs }) {
        const parent = refs.get("parent")
        if (!parent) return

        setParentRoutingLock(parent, true)

        const doc = scope.getDoc()

        return addGlobalEvent<PointerEvent>(doc, "pointermove", (e) => {
          const isMovingToSubmenu = isWithinPolygon(context.get("intentPolygon"), {
            x: e.clientX,
            y: e.clientY,
          })

          if (!isMovingToSubmenu) {
            send({ type: "POINTER_MOVED_AWAY_FROM_SUBMENU", src: "trigger-hover" })
            setParentRoutingLock(parent, false)
          }
        })
      },
      scrollToHighlightedItem({ scope, prop, context }) {
        const exec = () => {
          // don't scroll into view if we're using the pointer (or null when focus-trap autofocuses)
          const modality = getInteractionModality()
          if (modality === "pointer") return

          const collection = prop("collection")
          const scrollToIndexFn = prop("scrollToIndexFn")
          if (collection && scrollToIndexFn) {
            const value = context.get("highlightedValue")
            scrollToIndexFn({
              index: collection.indexOf(value),
              getElement: () => dom.getItemEl(scope, value, context.get("triggerValue")),
            })
            return
          }

          const itemEl = dom.getItemEl(scope, context.get("highlightedValue"), context.get("triggerValue"))
          const listEl = dom.getListEl(scope, dom.getContentEl(scope, context.get("triggerValue")))
          scrollToNearest(itemEl, { rootEl: listEl })
        }
        const rafCleanup = raf(() => {
          setInteractionModality("virtual")
          exec()
        }, scope.getWin())

        const contentEl = () => dom.getContentEl(scope, context.get("triggerValue"))
        const observe = (el: HTMLElement) => activeDescendantObserver.observe(el, exec)
        // A filter input holds the active descendant in dialog mode
        const cleanups = [
          whenNode(contentEl, observe, { defer: true, getRootNode: scope.getRootNode }),
          whenNode(() => dom.getInputEl(scope), observe, { defer: true, getRootNode: scope.getRootNode }),
        ]

        return () => {
          rafCleanup()
          cleanups.forEach((cleanup) => cleanup())
        }
      },
    },

    actions: {
      resetTypeahead({ refs }) {
        refs.get("typeaheadState").reset()
      },
      dispatchMenubarOpen({ scope, prop }) {
        const menubarEl = dom.getMenubarEl(scope, prop("menubar")?.rootId)
        if (!menubarEl) return
        const detail = {
          menuId: scope.id,
          triggerId: dom.getTriggerEl(scope)?.id,
        }
        dom.dispatchMenubarEvent(menubarEl, "menu:open", detail)
      },
      dispatchMenubarClose({ scope, prop, refs, event }) {
        const menubarEl = dom.getMenubarEl(scope, prop("menubar")?.rootId)
        if (!menubarEl) return
        const reason = refs.get("menubarCloseReason") ?? getOpenChangeReason(event) ?? "script"
        refs.set("menubarCloseReason", null)
        dom.dispatchMenubarEvent(menubarEl, "menu:close", {
          menuId: scope.id,
          reason,
        })
      },
      // a menu reopening at a new point would otherwise show at its last position until measured
      clearPosition({ scope }) {
        const positionerEl = dom.getPositionerEl(scope)
        positionerEl?.style.removeProperty("--x")
        positionerEl?.style.removeProperty("--y")
      },
      setAnchorPoint({ context, event }) {
        context.set("anchorPoint", (prev) => (isEqual(prev, event.point) ? prev : event.point))
      },
      // the pressed trigger, read from the event: a controlled triggerValue may not have updated yet
      setLongPress({ scope, refs, event }) {
        const target = dom.getActiveContextTriggerEl(scope, event.value)
        refs.set("longPress", { pointerId: event.pointerId, target })
      },
      setReturnFocusEl({ scope, refs }) {
        refs.set("returnFocusEl", scope.getActiveElement())
      },
      clearReturnFocusEl({ refs }) {
        refs.set("returnFocusEl", null)
      },
      setSubmenuPlacement({ context, computed, refs }) {
        if (!context.get("isSubmenu")) return
        const placement = computed("isRtl") ? "left-start" : "right-start"
        refs.set("positioningOverride", { placement, gutter: 0 })
      },
      reposition({ context, scope, prop, event, refs }) {
        if (refs.get("awaitingViewportSize")) return
        const getPositionerEl = () => dom.getPositionerEl(scope)
        // Use event.point if available for immediate repositioning (context menu)
        const anchorPoint = event.point ?? context.get("anchorPoint")

        const getAnchorRect = anchorPoint ? () => ({ width: 0, height: 0, ...anchorPoint }) : undefined

        const positioning = {
          ...prop("positioning"),
          ...refs.get("positioningOverride"),
        }

        // Use event.value if available for immediate repositioning (avoids lag)
        const triggerValue = event.value ?? context.get("triggerValue")
        const getTriggerEl = () => dom.getActiveTriggerEl(scope, triggerValue)
        getPlacement(getTriggerEl, getPositionerEl, {
          getArrowElement: () => dom.getArrowEl(scope),
          ...positioning,
          defer: true,
          getAnchorRect,
          ...(event.options ?? {}),
          listeners: false,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },
      setOptionState({ event }) {
        if (!event.option) return
        const { checked, onCheckedChange, type } = event.option
        if (type === "radio") {
          onCheckedChange?.(true)
        } else if (type === "checkbox") {
          onCheckedChange?.(!checked)
        }
      },
      clickHighlightedItem({ scope, prop, context, event, send }) {
        const itemEl = dom.getItemEl(scope, context.get("highlightedValue"), context.get("triggerValue"))
        if (!itemEl || itemEl.dataset.disabled) return
        const highlightedValue = context.get("highlightedValue")

        if (isAnchorElement(itemEl)) {
          const modifiers = getModifierKeys(event.modifiers)
          prop("navigate")?.({ value: highlightedValue!, node: itemEl, href: itemEl.href, modifiers })

          // match the item's click: modifier keys leave the link to the browser
          const linkEvent = { currentTarget: itemEl, button: 0, ...modifiers }
          if (isOpeningInNewTab(linkEvent) || isDownloadingEvent(linkEvent)) return

          send({
            type: "ITEM_CLICK",
            target: itemEl,
            id: itemEl.id,
            value: highlightedValue,
            closeOnSelect: dom.getItemCloseOnSelect(itemEl),
            modifiers,
            src: "item-select",
          })
        } else {
          const win = getWindow(itemEl)
          const init = { bubbles: true, cancelable: true, composed: true, ...getModifierKeys(event.modifiers) }
          queueMicrotask(() => itemEl.dispatchEvent(new win.MouseEvent("click", init)))
        }
      },
      setIntentPolygon({ context, scope, event }) {
        const menu = dom.getContentEl(scope, context.get("triggerValue"))
        const placement = context.get("currentPlacement")

        if (!menu || !placement) return

        const rect = menu.getBoundingClientRect()
        const polygon = getElementPolygon(rect, placement)
        if (!polygon) return

        const rightSide = getPlacementSide(placement) === "right"
        const bleed = rightSide ? -5 : +5

        context.set("intentPolygon", [{ ...event.point, x: event.point.x + bleed }, ...polygon])
      },
      clearIntentPolygon({ context }) {
        context.set("intentPolygon", null)
      },
      clearAnchorPoint({ context }) {
        context.set("anchorPoint", null)
      },
      unlockParentOnOpen({ refs, context, scope }) {
        const parent = refs.get("parent")
        if (context.get("isSubmenu")) {
          const value = dom.getTriggerId(scope)
          parent?.send({ type: "HIGHLIGHTED.SUGGEST", value })
        }
        setParentRoutingLock(parent, false)
      },
      unlockParentOnClose({ refs, context }) {
        unlockParentAfterChildClose(refs.get("parent"), context.get("isSubmenu"))
      },
      setHighlightedItem({ context, event }) {
        const value = event.value || dom.getItemValue(event.target)
        context.set("highlightedValue", value)
      },
      clearHighlightedItem({ context }) {
        context.set("highlightedValue", null)
      },
      clearHighlightForNewContent({ context, scope, refs }) {
        if (!dom.getViewportEl(scope)) return
        context.set("highlightedValue", null)
        refs.get("typeaheadState").reset()
      },
      setActivationDirection({ context, event, scope }) {
        const fromEl = dom.getActiveTriggerEl(scope, context.get("triggerValue"))
        const toEl = dom.getActiveTriggerEl(scope, event.value)
        context.set("activationDirection", getPopupActivationDirection(fromEl, toEl))
      },
      clearActivationDirection({ context }) {
        context.set("activationDirection", null)
      },
      setPreviousTriggerValue({ context }) {
        context.set("previousTriggerValue", context.get("triggerValue"))
      },
      startTriggerSwitch({ context, refs, scope, send }) {
        refs.get("cancelTriggerSwitch")?.()
        context.set("transitioning", true)
        const positionerEl = dom.getPositionerEl(scope)
        if (!positionerEl) return
        positionerEl.setAttribute("data-transitioning", "")
        refs.set("awaitingViewportSize", !!dom.getViewportEl(scope))
        const cancel = waitForAnimationEnd(positionerEl, () => send({ type: "TRIGGER_SWITCH.END" }))
        refs.set("cancelTriggerSwitch", cancel)
      },
      endTriggerSwitch({ context, refs }) {
        context.set("previousTriggerValue", null)
        refs.get("cancelTriggerSwitch")?.()
        refs.set("cancelTriggerSwitch", null)
        refs.set("awaitingViewportSize", false)
        context.set("transitioning", false)
      },
      // Read once the machine starts in the browser, so server and hydration markup leave it out
      setIsWebKit({ context }) {
        context.set("isWebKit", isWebKit())
      },
      highlightFirstIfAlways({ prop, scope, context, refs }) {
        if (prop("autoHighlight") !== "always") return
        refs.get("autoHighlightFrame").request(() => {
          if (!dom.getInputEl(scope) || context.get("highlightedValue") != null) return
          const first = getEdgeValue(scope, context.get("triggerValue"), prop("collection"), "first")
          if (first != null) context.set("highlightedValue", first)
        }, scope.getWin())
      },
      warnIfFilterInputNotDialog({ prop, scope }) {
        if (process.env.NODE_ENV === "production" || prop("popupType") === "dialog") return
        raf(() => {
          if (!dom.getInputEl(scope)) return
          console.warn("[@zag-js/menu] A menu with a filter input needs `popupType` set to `dialog`.")
        }, scope.getWin())
      },
      warnIfListMissing({ scope, context }) {
        if (process.env.NODE_ENV === "production") return
        raf(() => {
          const contentEl = dom.getContentEl(scope, context.get("triggerValue"))
          if (!contentEl || dom.getListEl(scope, contentEl)) return
          console.warn("[@zag-js/menu] Render the items inside `getListProps()`; the list holds and scrolls them.")
        }, scope.getWin())
      },
      // A submenu removed while it held focus (its trigger was filtered out) hands focus back to its parent.
      // Some frameworks blur the focused element as they remove it, so check where focus ended up.
      focusParentIfOrphaned({ refs, scope }) {
        const parent = refs.get("parent")
        if (!parent) return
        queueMicrotask(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl && activeEl !== scope.getDoc().body) return
          parent.send({ type: "FOCUS_MENU" })
        })
      },
      // Arrow keys from a filter input cycle through the input: past either end of the list the highlight
      // returns to the input, unless `autoHighlight` keeps an item highlighted
      navigateFromInput({ context, scope, event, prop }) {
        const collection = prop("collection")
        const current = context.get("highlightedValue")
        const wrap = !!prop("autoHighlight")
        let value: string | null = null
        if (event.key === "first" || event.key === "last")
          value = getEdgeValue(scope, context.get("triggerValue"), collection, event.key)
        else if (event.key === "next")
          value =
            getAdjacentValue(scope, context.get("triggerValue"), collection, current, 1) ??
            (wrap ? getEdgeValue(scope, context.get("triggerValue"), collection, "first") : null)
        else if (event.key === "prev")
          value =
            getAdjacentValue(scope, context.get("triggerValue"), collection, current, -1) ??
            (wrap ? getEdgeValue(scope, context.get("triggerValue"), collection, "last") : null)
        else if (event.key === "page-next" || event.key === "page-prev") {
          const step = event.key === "page-next" ? prop("pageSize") : -prop("pageSize")
          value = getPageValue(scope, context.get("triggerValue"), collection, current, step)
        }
        context.set("highlightedValue", value)
      },
      // Keeps the highlight on a rendered item once the consumer has re-rendered the filtered items
      syncInputHighlight({ context, scope, event, prop, refs }) {
        const queryChanged = event.type === "INPUT.CHANGE"
        refs.get("syncHighlightFrame").request(() => {
          const inputEl = dom.getInputEl(scope)
          if (!inputEl) return
          const collection = prop("collection")
          const autoHighlight = prop("autoHighlight")
          const hasQuery = inputEl.value.trim() !== ""
          const current = context.get("highlightedValue")
          const isRendered = hasItemValue(scope, context.get("triggerValue"), collection, current)
          if (autoHighlight === "always" || (autoHighlight && hasQuery)) {
            if (queryChanged || !isRendered)
              context.set("highlightedValue", getEdgeValue(scope, context.get("triggerValue"), collection, "first"))
            return
          }
          if (autoHighlight && queryChanged) {
            context.set("highlightedValue", null)
            return
          }
          if (current != null && !isRendered) context.set("highlightedValue", null)
        }, scope.getWin())
      },
      closeTreeAndTab({ refs, send, scope, context, event }) {
        const positioners = [dom.getPositionerEl(scope)]
        let root = refs.get("parent")
        while (root) {
          positioners.push(dom.getPositionerEl(root.scope))
          const parent = root.refs.get("parent")
          if (!parent) break
          root = parent
        }

        const rootScope = root?.scope ?? scope
        const triggerValue = (root?.context ?? context).get("triggerValue")
        const triggerEl = dom.getActiveTriggerEl(rootScope, triggerValue)
        const nextEl = getAdjacentTabbable(triggerEl, { exclude: positioners, backward: event.shiftKey })

        const closeEvent = { type: "CLOSE", src: "tab-key", restoreFocus: nextEl ? false : undefined }
        if (root) root.send(closeEvent)
        else send(closeEvent)
        nextEl?.focus({ preventScroll: true })
      },
      focusMenu({ scope, event, refs, context, prop }) {
        const openEvent = event.type === "CONTROLLED.OPEN" && event.previousEvent ? event.previousEvent : event
        if (openEvent.focus === false) return
        const source = getFocusSource(event)
        const target = event.target
        refs.get("focusMenuFrame").request(() => {
          const contentEl = dom.getContentEl(scope, context.get("triggerValue"))
          const children = refs.get("children")
          const activeEl = scope.getActiveElement()
          // Submenus that aren't portalled sit inside this content
          const ownsFocus = contains(contentEl, activeEl) && !dom.isTargetWithinMenuTree(activeEl, children)
          const initialFocusEl = getInitialFocus({
            root: contentEl,
            getInitialEl: prop("initialFocusEl"),
            enabled: !ownsFocus,
            filter(node) {
              return !node.role?.startsWith("menuitem") && !dom.isTargetWithinMenuTree(node, children)
            },
          })
          if (!initialFocusEl) return
          // Real focus: a hover-opened submenu leaves focus on its trigger item
          if (source === "hover" && !prop("virtualFocus")) return
          // A filter input is entered on purpose. Hovering a submenu open leaves focus where it is
          // until the pointer moves onto an item, and a touch open keeps the on-screen keyboard down.
          if (isEditableElement(initialFocusEl)) {
            if (source === "hover") return
            if (source === "touch") {
              contentEl?.focus({ preventScroll: true })
              return
            }
            if (source === "pointer" && dom.isFocusHeldBySubmenuOf(target, children)) return
          }
          initialFocusEl.focus({ preventScroll: true })
        }, scope.getWin())
      },
      cancelFocusMenu({ refs }) {
        refs.get("focusMenuFrame").cancel()
      },
      highlightFocusedItem({ context, event }) {
        // Echo of our own focus move
        if (context.get("highlightedValue") === event.value) return
        context.set("highlightedValue", event.value)
      },
      focusHighlightedItem({ context, prop, scope, refs }) {
        if (prop("virtualFocus")) return
        // The filter input owns focus
        if (dom.getInputEl(scope)) return

        const contentEl = dom.getContentEl(scope, context.get("triggerValue"))
        const activeEl = scope.getActiveElement()
        // An open submenu holds its own focus
        if (!contains(contentEl, activeEl) || dom.isTargetWithinMenuTree(activeEl, refs.get("children"))) return

        if (context.get("highlightedValue") == null) {
          focusWithoutScroll(contentEl)
          return
        }

        const getItemEl = () => dom.getItemEl(scope, context.get("highlightedValue"), context.get("triggerValue"))
        const itemEl = getItemEl()
        if (itemEl) {
          focusWithoutScroll(itemEl)
          return
        }

        // Virtualized item not mounted yet
        refs.get("focusItemFrame").request(() => {
          focusWithoutScroll(getItemEl() ?? contentEl)
        }, scope.getWin())
      },
      cancelFocusItem({ refs }) {
        refs.get("focusItemFrame").cancel()
      },
      cancelHighlightFrames({ refs }) {
        refs.get("autoHighlightFrame").cancel()
        refs.get("syncHighlightFrame").cancel()
        refs.get("cancelEdgeHighlight")?.()
        refs.set("cancelEdgeHighlight", null)
      },
      highlightFirstItem(params) {
        highlightEdgeItem(params, "first")
      },
      highlightFirstItemFromKeyboard(params) {
        if (!params.event.keyboard) return
        highlightEdgeItem(params, "first")
      },
      highlightLastItem(params) {
        highlightEdgeItem(params, "last")
      },
      highlightNextItem({ context, scope, event, prop }) {
        const collection = prop("collection")
        const current = context.get("highlightedValue")
        const loop = event.loop ?? prop("loopFocus")
        const next =
          getAdjacentValue(scope, context.get("triggerValue"), collection, current, 1) ??
          (loop ? getEdgeValue(scope, context.get("triggerValue"), collection, "first") : current)
        context.set("highlightedValue", next)
      },
      highlightPrevItem({ context, scope, event, prop }) {
        const collection = prop("collection")
        const current = context.get("highlightedValue")
        const loop = event.loop ?? prop("loopFocus")
        const prev =
          getAdjacentValue(scope, context.get("triggerValue"), collection, current, -1) ??
          (loop ? getEdgeValue(scope, context.get("triggerValue"), collection, "last") : current)
        context.set("highlightedValue", prev)
      },
      highlightNextPage({ context, scope, prop }) {
        const triggerValue = context.get("triggerValue")
        const next = getPageValue(
          scope,
          triggerValue,
          prop("collection"),
          context.get("highlightedValue"),
          prop("pageSize"),
        )
        if (next != null) context.set("highlightedValue", next)
      },
      highlightPrevPage({ context, scope, prop }) {
        const triggerValue = context.get("triggerValue")
        const prev = getPageValue(
          scope,
          triggerValue,
          prop("collection"),
          context.get("highlightedValue"),
          -prop("pageSize"),
        )
        if (prev != null) context.set("highlightedValue", prev)
      },
      invokeOnSelect({ context, prop, scope, event }) {
        const value = event.value || dom.getItemValue(event.target) || context.get("highlightedValue")
        if (value == null) return

        const node = dom.getItemEl(scope, value, context.get("triggerValue"))
        dom.dispatchSelectionEvent(node, value)

        prop("onSelect")?.({ value, modifiers: getModifierKeys(event.modifiers) })
      },
      focusTrigger({ scope, context, event, refs, prop }) {
        const restoreFocus = event.restoreFocus ?? event.previousEvent?.restoreFocus
        const finalFocusEl = prop("finalFocusEl")
        if (context.get("isSubmenu") || restoreFocus === false || finalFocusEl === false) return

        const getFinalFocusEl = () => finalFocusEl?.()

        // Context menus return focus to whatever was focused when they opened
        if (context.get("anchorPoint")) {
          const returnFocusEl = refs.get("returnFocusEl")
          const focusedEl = scope.getActiveElement()
          const contentEl = dom.getContentEl(scope)
          refs.get("returnFocusFrame").request(() => {
            const activeEl = scope.getActiveElement()
            if (activeEl !== focusedEl && isFocusOutside(activeEl, [contentEl])) return
            const el = getFinalFocusEl() || returnFocusEl
            el?.focus({ preventScroll: true })
          }, scope.getWin())
          return
        }

        // A pointer choice shouldn't draw a focus ring on the trigger
        const pointer = !!(event.pointer ?? event.previousEvent?.pointer)
        queueMicrotask(() => {
          const el = getFinalFocusEl() || dom.getActiveTriggerEl(scope, context.get("triggerValue"))
          el?.focus({ preventScroll: true, focusVisible: !pointer })
        })
      },
      cancelReturnFocus({ refs }) {
        refs.get("returnFocusFrame").cancel()
      },
      highlightMatchedItem({ scope, context, event, refs, prop }) {
        const collection = prop("collection")
        if (collection) {
          const value = collection.findByText(refs.get("typeaheadState").type(event.key, scope.getWin()), {
            activeValue: context.get("highlightedValue"),
          })
          if (value != null) context.set("highlightedValue", value)
          return
        }
        const node = dom.getElemByKey(scope, {
          key: event.key,
          value: context.get("highlightedValue"),
          typeahead: refs.get("typeaheadState"),
          triggerValue: context.get("triggerValue"),
        })
        if (!node) return
        context.set("highlightedValue", dom.getItemValue(node))
      },
      setParentMenu({ refs, event, context }) {
        refs.set("parent", event.value)
        context.set("isSubmenu", true)
      },
      setChildMenu({ refs, event }) {
        const children = refs.get("children")
        children[event.id] = event.value
        refs.set("children", children)
      },
      removeChildMenu({ refs, event }) {
        const children = refs.get("children")
        if (children[event.id] !== event.value) return
        delete children[event.id]
        refs.set("children", children)
      },
      closeUnhighlightedSubmenus({ refs, computed }) {
        const highlightedId = computed("highlightedId")
        const children = refs.get("children")
        for (const id in children) {
          const child = children[id]
          if (!child.state.hasTag("open")) continue
          if (dom.getTriggerId(child.scope) === highlightedId) continue
          child.send({ type: "CLOSE", src: "arrow-key" })
        }
      },
      closeSiblingMenus({ refs, event, scope, context }) {
        const target = event.target
        if (!dom.isTriggerItem(target)) return
        const hoveredChildId = target?.getAttribute(parts.triggerItem.attr)
        const children = refs.get("children")
        for (const id in children) {
          if (id === hoveredChildId) continue
          const child = children[id]
          // Don't close if pointer is within the child's intent polygon (user moving toward submenu)
          const intentPolygon = child.context.get("intentPolygon")
          if (intentPolygon && event.point && isPointInPolygon(intentPolygon, event.point)) {
            continue
          }
          // Focus parent menu before closing to prevent focus from escaping
          // (fixes issue where submenus with focusable elements cause parent to close)
          dom.getContentEl(scope, context.get("triggerValue"))?.focus({ preventScroll: true })
          child.send({ type: "CLOSE", src: "trigger-hover" })
        }
      },
      closeRootMenu({ refs, event }) {
        closeRootMenu({ parent: refs.get("parent"), src: "item-select", pointer: event.pointer })
      },
      openSubmenu({ refs, scope, context, event }) {
        const item = dom.getItemEl(scope, context.get("highlightedValue"), context.get("triggerValue"))
        const id = item?.getAttribute(parts.triggerItem.attr)
        const children = refs.get("children")
        const child = id ? children[id] : null
        child?.send({ type: "OPEN_AUTOFOCUS", src: event.src })
      },
      focusParentMenu({ refs, scope }) {
        const parent = refs.get("parent")
        // Focus the trigger item now so the next key isn't lost
        if (parent && !parent.prop("virtualFocus")) dom.getTriggerItemEl(scope)?.focus({ preventScroll: true })
        parent?.send({ type: "FOCUS_MENU" })
      },
      setLastHighlightedItem({ context, event }) {
        context.set("lastHighlightedValue", dom.getItemValue(event.target))
      },
      suggestHighlightedItem({ context, event }) {
        const value = event.value
        if (!value) return
        if (context.get("highlightedValue") != null) {
          context.set("lastHighlightedValue", value)
          return
        }
        context.set("highlightedValue", value)
      },
      restoreHighlightedItem({ context }) {
        const last = context.get("lastHighlightedValue")
        context.set("lastHighlightedValue", null)
        if (!last) return
        context.set("highlightedValue", last)
      },
      restoreParentHighlightedItem({ refs }) {
        refs.get("parent")?.send({ type: "HIGHLIGHTED.RESTORE" })
      },
      invokeOnOpen({ prop, event }) {
        prop("onOpenChange")?.({ open: true, reason: getOpenChangeReason(event) })
      },
      invokeOnClose({ prop, event, refs }) {
        refs.set("closeRequest", event)
        prop("onOpenChange")?.({ open: false, reason: getOpenChangeReason(event) })
      },
      releaseParentRoutingLock({ refs, context }) {
        if (!context.get("isSubmenu")) return
        unlockParentOnSubmenuClose(refs.get("parent"))
      },
      toggleVisibility({ event, send, prop, refs }) {
        const isOpen = !!prop("open")
        send({
          type: isOpen ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
          // Something else can happen before the owner closes, like new results
          previousEvent: isOpen ? event : (refs.get("closeRequest") ?? event),
        })
      },
      setTriggerValue({ context, event }) {
        if (event.value === undefined) return
        context.set("triggerValue", event.value)
      },
      // runs on every open/closed entry, so any non-swap transition clears the flag
      setInstant({ context, event }) {
        context.set("instant", !!event.instant)
      },
    },
  },
})

function setViewportSize(params: Params<MenuSchema>, size: ViewportSize) {
  const { context, scope, refs, send } = params
  context.set("viewportSize", size)
  const positionerEl = dom.getPositionerEl(scope)
  for (const [key, value] of Object.entries(getViewportSizeStyle(size))) {
    positionerEl?.style.setProperty(key, value)
  }
  if (!refs.get("awaitingViewportSize")) return
  refs.set("awaitingViewportSize", false)
  send({ type: "POSITIONING.SET" })
}

// Waits for lazy-mounted content before reading its items
function highlightEdgeItem(params: Params<MenuSchema>, edge: "first" | "last") {
  const { context, scope, prop, refs } = params
  refs.get("cancelEdgeHighlight")?.()
  const cancel = whenNode(
    () => dom.getContentEl(scope, context.get("triggerValue")),
    () => {
      const value = getEdgeValue(scope, context.get("triggerValue"), prop("collection"), edge)
      if (value == null) return
      context.set("highlightedValue", value)
    },
    { defer: true, getRootNode: scope.getRootNode },
  )
  refs.set("cancelEdgeHighlight", cancel)
}
