import { createGuards, createMachine, type Transition } from "@zag-js/core"
import { trackDismissableElement } from "@zag-js/dismissable"
import {
  addDomEvent,
  AnimationFrame,
  clickIfLink,
  contains,
  getByTypeahead,
  getEventTarget,
  getInitialFocus,
  getModifierKeys,
  getWindow,
  isAnchorElement,
  isDownloadingEvent,
  isEditableElement,
  isFocusOutside,
  isOpeningInNewTab,
  observeAttributes,
  raf,
  returnFocusTo,
  scrollToNearest,
  startTimeout,
} from "@zag-js/dom-query"
import { getInteractionModality, setInteractionModality, trackFocusVisible } from "@zag-js/focus-visible"
import { getPlacement, getPlacementSide, type Placement } from "@zag-js/popper"
import { getElementPolygon, isPointInPolygon, type Point } from "@zag-js/rect-utils"
import { isEqual } from "@zag-js/utils"
import * as dom from "./menu.dom"
import type { MenuSchema } from "./menu.types"
import {
  closeRootMenu,
  isWithinPolygon,
  resolveItemId,
  setParentRoutingLock,
  unlockParentAfterChildClose,
  unlockParentOnSubmenuClose,
} from "./menu.utils"

const { not, and, or } = createGuards<MenuSchema>()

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

export const machine = createMachine<MenuSchema>({
  props({ props }) {
    return {
      closeOnSelect: true,
      typeahead: true,
      composite: true,
      loopFocus: false,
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

  context({ bindable, prop, scope }) {
    return {
      highlightedValue: bindable<string | null>(() => ({
        defaultValue: prop("defaultHighlightedValue") || null,
        value: prop("highlightedValue"),
        onChange(value) {
          prop("onHighlightChange")?.({ highlightedValue: value })
        },
      })),
      lastHighlightedValue: bindable<string | null>(() => ({
        defaultValue: null,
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
    }
  },

  refs() {
    return {
      parent: null,
      children: {},
      pointerRoutingLocked: false,
      typeaheadState: { ...getByTypeahead.defaultOptions },
      positioningOverride: {},
      focusMenuFrame: AnimationFrame.create(),
      returnFocusFrame: AnimationFrame.create(),
      returnFocusEl: null,
    }
  },

  exit: ["cancelFocusMenu", "cancelReturnFocus"],

  computed: {
    isRtl: ({ prop }) => prop("dir") === "rtl",
    isTypingAhead: ({ refs }) => refs.get("typeaheadState").keysSoFar !== "",
    highlightedId: ({ context, scope, refs }) =>
      resolveItemId(refs.get("children"), context.get("highlightedValue"), scope),
  },

  watch({ track, action, context, prop }) {
    track([() => context.get("isSubmenu")], () => {
      action(["setSubmenuPlacement"])
    })
    track([() => context.hash("anchorPoint")], () => {
      if (!context.get("anchorPoint")) return
      action(["reposition"])
    })
    track([() => prop("open")], () => {
      action(["toggleVisibility"])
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
          actions: ["setAnchorPoint", "setReturnFocusEl", "setTriggerValue"],
        },
        CONTEXT_MENU: [
          {
            guard: "isOpenControlled",
            actions: ["setAnchorPoint", "setReturnFocusEl", "setTriggerValue", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setAnchorPoint", "setReturnFocusEl", "setTriggerValue", "invokeOnOpen"],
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
      effects: ["waitForLongPress"],
      on: {
        OPEN: openTransitions,
        CLOSE: cancelOpenTransition,
        "CONTROLLED.OPEN": { target: "open", actions: ["reposition"] },
        "CONTROLLED.CLOSE": { target: "closed", actions: ["focusTrigger"] },
        CONTEXT_MENU_CANCEL: cancelOpenTransition,
        "LONG_PRESS.OPEN": [
          {
            guard: "isOpenControlled",
            target: "opening:requested",
            actions: ["setTriggerValue", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setTriggerValue", "invokeOnOpen", "reposition"],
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
        BLUR: cancelOpenTransition,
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
      effects: ["trackPointerMove", "trackInteractOutside", "waitForCloseDelay"],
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
            actions: ["focusParentMenu", "restoreParentHighlightedItem"],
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
      entry: ["clearHighlightedItem", "unlockParentOnClose", "clearAnchorPoint", "clearReturnFocusEl"],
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
          actions: ["setAnchorPoint", "setReturnFocusEl", "setTriggerValue"],
        },
        CONTEXT_MENU: [
          {
            guard: "isOpenControlled",
            actions: ["setAnchorPoint", "setReturnFocusEl", "setTriggerValue", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setAnchorPoint", "setReturnFocusEl", "setTriggerValue", "invokeOnOpen"],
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
      effects: ["trackInteractOutside", "trackFocusVisible", "trackPositioning", "scrollToHighlightedItem"],
      entry: ["focusMenu", "unlockParentOnOpen"],
      exit: ["cancelFocusMenu"],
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
          actions: ["setAnchorPoint", "setTriggerValue", "focusMenu"],
        },
        ARROW_UP: {
          actions: ["highlightPrevItem", "focusMenu"],
        },
        ARROW_DOWN: {
          actions: ["highlightNextItem", "focusMenu"],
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
          actions: ["highlightFirstItem", "focusMenu"],
        },
        END: {
          actions: ["highlightLastItem", "focusMenu"],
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
            guard: not("isPointerRoutingLocked"),
            actions: ["setHighlightedItem", "focusMenu", "closeSiblingMenus"],
          },
          {
            actions: ["setLastHighlightedItem", "closeSiblingMenus"],
          },
        ],
        ITEM_POINTERLEAVE: {
          guard: and(not("isPointerRoutingLocked"), not("isTriggerItem")),
          actions: ["clearHighlightedItem"],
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
          actions: ["highlightMatchedItem"],
        },
        FOCUS_MENU: {
          actions: ["focusMenu"],
        },
        "POSITIONING.SET": {
          actions: ["reposition"],
        },
      },
    },
  },

  implementations: {
    guards: {
      closeOnSelect: ({ prop, event }) => !!(event?.closeOnSelect ?? prop("closeOnSelect")),
      // whether the trigger is also a menu item
      isTriggerItem: ({ event }) => dom.isTriggerItem(event.target),
      // whether the trigger item is the active item
      isTriggerItemHighlighted: ({ event, scope, computed }) => {
        const target = (event.target ?? scope.getById(computed("highlightedId")!)) as HTMLElement | null
        return !!target?.hasAttribute("data-controls")
      },
      isSubmenu: ({ context }) => context.get("isSubmenu"),
      isPointerRoutingLocked: ({ refs }) => refs.get("pointerRoutingLocked"),
      isHighlightedItemEditable: ({ scope, computed }) => isEditableElement(scope.getById(computed("highlightedId")!)),
      // guard assertions (for controlled mode)
      isOpenControlled: ({ prop }) => prop("open") !== undefined,
      isArrowLeftEvent: ({ event }) => event.previousEvent?.type === "ARROW_LEFT",
      isArrowUpEvent: ({ event }) => event.previousEvent?.type === "ARROW_UP",
      isArrowDownEvent: ({ event }) => event.previousEvent?.type === "ARROW_DOWN",
      isOpenAutoFocusEvent: ({ event }) => event.previousEvent?.type === "OPEN_AUTOFOCUS",
    },

    effects: {
      waitForOpenDelay({ send, scope }) {
        return startTimeout({ delay: 200, fn: () => send({ type: "DELAY.OPEN" }), win: scope.getWin() })
      },
      waitForCloseDelay({ send, scope }) {
        return startTimeout({ delay: 100, fn: () => send({ type: "DELAY.CLOSE" }), win: scope.getWin() })
      },
      waitForLongPress({ send, scope }) {
        return startTimeout({ delay: 700, fn: () => send({ type: "LONG_PRESS.OPEN" }), win: scope.getWin() })
      },
      trackFocusVisible({ scope }) {
        return trackFocusVisible({ root: scope.getRootNode?.() })
      },
      trackPositioning({ context, prop, scope, refs }) {
        // Context menus use anchorPoint-based positioning via watch, not trigger-based
        const hasContextTrigger = dom.getContextTriggerEl(scope) || dom.getContextTriggerEls(scope).length > 0
        if (hasContextTrigger) return
        const positioning = {
          ...prop("positioning"),
          ...refs.get("positioningOverride"),
        }
        context.set("currentPlacement", positioning.placement!)
        const getPositionerEl = () => dom.getPositionerEl(scope)
        const getTriggerEl = () => dom.getActiveTriggerEl(scope, context.get("triggerValue"))
        return getPlacement(getTriggerEl, getPositionerEl, {
          ...positioning,
          defer: true,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },
      trackInteractOutside({ refs, scope, prop, context, send }) {
        const getContentEl = () => dom.getContentEl(scope)
        let restoreFocus = true

        // Helper to check if target is within any context trigger
        const isWithinAnyContextTrigger = (target: EventTarget | null) => {
          return dom.getContextTriggerEls(scope).some((el) => contains(el, target as Element | null))
        }

        return trackDismissableElement(getContentEl, {
          type: "menu",
          defer: true,
          getRootNode: scope.getRootNode,
          layerStyleTargets: [() => dom.getPositionerEl(scope)],
          exclude: [dom.getTriggerEl(scope), ...dom.getTriggerEls(scope)].filter(Boolean) as HTMLElement[],
          onInteractOutside: prop("onInteractOutside"),
          onRequestDismiss: prop("onRequestDismiss"),
          onFocusOutside(event) {
            prop("onFocusOutside")?.(event)

            const target = getEventTarget(event.detail.originalEvent)
            if (isWithinAnyContextTrigger(target)) {
              event.preventDefault()
              return
            }
            if (dom.isTargetWithinMenuTree(target, refs.get("children"))) {
              event.preventDefault()
              return
            }
          },
          onEscapeKeyDown(event) {
            prop("onEscapeKeyDown")?.(event)
            if (context.get("isSubmenu")) event.preventDefault()
            closeRootMenu({ parent: refs.get("parent") })
          },
          onPointerDownOutside(event) {
            prop("onPointerDownOutside")?.(event)

            const target = getEventTarget(event.detail.originalEvent)
            // Only prevent dismissal for right-clicks on context triggers
            // Left-clicks should dismiss the menu normally
            if (isWithinAnyContextTrigger(target) && event.detail.contextmenu) {
              event.preventDefault()
              return
            }
            restoreFocus = !event.detail.focusable
          },
          onDismiss() {
            send({ type: "CLOSE", src: "interact-outside", restoreFocus })
          },
        })
      },
      trackPointerMove({ context, scope, send, refs }) {
        const parent = refs.get("parent")
        if (!parent) return

        setParentRoutingLock(parent, true)

        const doc = scope.getDoc()

        return addDomEvent(doc, "pointermove", (e) => {
          const isMovingToSubmenu = isWithinPolygon(context.get("intentPolygon"), {
            x: e.clientX,
            y: e.clientY,
          })

          if (!isMovingToSubmenu) {
            send({ type: "POINTER_MOVED_AWAY_FROM_SUBMENU" })
            setParentRoutingLock(parent, false)
          }
        })
      },
      scrollToHighlightedItem({ scope, computed }) {
        const exec = () => {
          // don't scroll into view if we're using the pointer (or null when focus-trap autofocuses)
          const modality = getInteractionModality()
          if (modality === "pointer") return

          const itemEl = scope.getById(computed("highlightedId")!)
          const contentEl = dom.getContentEl(scope)

          scrollToNearest(itemEl, { rootEl: contentEl })
        }
        const rafCleanup = raf(() => {
          setInteractionModality("virtual")
          exec()
        }, scope.getWin())

        const contentEl = () => dom.getContentEl(scope)
        const observerCleanup = observeAttributes(contentEl, {
          defer: true,
          attributes: ["aria-activedescendant"],
          callback: exec,
        })

        return () => {
          rafCleanup()
          observerCleanup()
        }
      },
    },

    actions: {
      setAnchorPoint({ context, event }) {
        context.set("anchorPoint", (prev) => (isEqual(prev, event.point) ? prev : event.point))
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
          ...positioning,
          defer: true,
          win: scope.getWin(),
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
      clickHighlightedItem({ scope, computed, prop, context, event, send }) {
        const itemEl = scope.getById(computed("highlightedId")!)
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
          })
        } else {
          const win = getWindow(itemEl)
          const init = { bubbles: true, cancelable: true, composed: true, ...getModifierKeys(event.modifiers) }
          queueMicrotask(() => itemEl.dispatchEvent(new win.MouseEvent("click", init)))
        }
      },
      setIntentPolygon({ context, scope, event }) {
        const menu = dom.getContentEl(scope)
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
      focusMenu({ scope, refs, prop }) {
        refs.get("focusMenuFrame").request(() => {
          const contentEl = dom.getContentEl(scope)
          const initialFocusEl = getInitialFocus({
            root: contentEl,
            getInitialEl: prop("initialFocusEl"),
            enabled: !contains(contentEl, scope.getActiveElement()),
            filter(node) {
              return !node.role?.startsWith("menuitem")
            },
          })
          if (!initialFocusEl) return
          initialFocusEl.focus({ preventScroll: true })
        }, scope.getWin())
      },
      cancelFocusMenu({ refs }) {
        refs.get("focusMenuFrame").cancel()
      },
      highlightFirstItem({ context, scope }) {
        // use raf in event content is lazy mounted
        const highlight = () => {
          const first = dom.getFirstEl(scope)
          if (!first) return
          context.set("highlightedValue", dom.getItemValue(first))
        }
        if (dom.getContentEl(scope)) queueMicrotask(highlight)
        else raf(highlight, scope.getWin())
      },
      highlightLastItem({ context, scope }) {
        // use raf in event content is lazy mounted
        const highlight = () => {
          const last = dom.getLastEl(scope)
          if (!last) return
          context.set("highlightedValue", dom.getItemValue(last))
        }
        if (dom.getContentEl(scope)) queueMicrotask(highlight)
        else raf(highlight, scope.getWin())
      },
      highlightNextItem({ context, scope, event, prop }) {
        const next = dom.getNextEl(scope, {
          loop: event.loop,
          value: context.get("highlightedValue"),
          loopFocus: prop("loopFocus"),
        })
        context.set("highlightedValue", dom.getItemValue(next))
      },
      highlightPrevItem({ context, scope, event, prop }) {
        const prev = dom.getPrevEl(scope, {
          loop: event.loop,
          value: context.get("highlightedValue"),
          loopFocus: prop("loopFocus"),
        })
        context.set("highlightedValue", dom.getItemValue(prev))
      },
      invokeOnSelect({ context, prop, scope, event }) {
        const value = event.value || dom.getItemValue(event.target) || context.get("highlightedValue")
        if (value == null) return

        const node = dom.getItemEl(scope, value)
        dom.dispatchSelectionEvent(node, value)

        prop("onSelect")?.({ value, modifiers: getModifierKeys(event.modifiers) })
      },
      focusTrigger({ scope, context, event, refs, prop }) {
        const restoreFocus = event.restoreFocus ?? event.previousEvent?.restoreFocus
        if (context.get("isSubmenu") || restoreFocus === false) return

        const getFinalFocusEl = () => prop("finalFocusEl")?.()

        // Context menus return focus to whatever was focused when they opened
        if (context.get("anchorPoint")) {
          const returnFocusEl = refs.get("returnFocusEl")
          const focusedEl = scope.getActiveElement()
          const containers = [dom.getContentEl(scope)]
          refs.get("returnFocusFrame").request(() => {
            const activeEl = scope.getActiveElement()
            if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
            returnFocusTo(getFinalFocusEl() || returnFocusEl, { preventScroll: true })
          }, scope.getWin())
          return
        }

        queueMicrotask(() => {
          const el = getFinalFocusEl() || dom.getActiveTriggerEl(scope, context.get("triggerValue"))
          returnFocusTo(el, { preventScroll: true })
        })
      },
      cancelReturnFocus({ refs }) {
        refs.get("returnFocusFrame").cancel()
      },
      highlightMatchedItem({ scope, context, event, refs }) {
        const node = dom.getElemByKey(scope, {
          key: event.key,
          value: context.get("highlightedValue"),
          typeaheadState: refs.get("typeaheadState"),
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
      closeSiblingMenus({ refs, event, scope }) {
        const target = event.target
        if (!dom.isTriggerItem(target)) return
        const hoveredChildId = target?.getAttribute("data-uid")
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
          dom.getContentEl(scope)?.focus({ preventScroll: true })
          child.send({ type: "CLOSE" })
        }
      },
      closeRootMenu({ refs }) {
        closeRootMenu({ parent: refs.get("parent") })
      },
      openSubmenu({ refs, scope, computed }) {
        const item = scope.getById(computed("highlightedId")!)
        const id = item?.getAttribute("data-uid")
        const children = refs.get("children")
        const child = id ? children[id] : null
        child?.send({ type: "OPEN_AUTOFOCUS" })
      },
      focusParentMenu({ refs }) {
        refs.get("parent")?.send({ type: "FOCUS_MENU" })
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
      invokeOnOpen({ prop }) {
        prop("onOpenChange")?.({ open: true })
      },
      invokeOnClose({ prop }) {
        prop("onOpenChange")?.({ open: false })
      },
      releaseParentRoutingLock({ refs, context }) {
        if (!context.get("isSubmenu")) return
        unlockParentOnSubmenuClose(refs.get("parent"))
      },
      toggleVisibility({ prop, event, send }) {
        send({
          type: prop("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
          previousEvent: event,
        })
      },
      setTriggerValue({ context, event }) {
        if (event.value === undefined) return
        context.set("triggerValue", event.value)
      },
    },
  },
})
