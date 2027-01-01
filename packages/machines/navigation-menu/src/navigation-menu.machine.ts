import { setup, type Params, type Scope } from "@zag-js/core"
import { trackDismissableElement, type LayerSnapshot } from "@zag-js/dom-query/dismissable"
import { addDomEvent, addGlobalEvent, AnimationFrame, contains, Timeout } from "@zag-js/dom-query"
import { createSharedMutationObserver, resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import { isPointEqual, type Point } from "@zag-js/utils/geometry"
import { getPlacement } from "@zag-js/popper"
import type { ActivationDirection, Rect, Size } from "@zag-js/types"
import { callAll } from "@zag-js/utils/functions"
import { ensureProps } from "@zag-js/utils/guard"
import * as dom from "./navigation-menu.dom"
import type { NavigationMenuSchema, Placement, ValueChangeReason } from "./navigation-menu.types"
import {
  getPositioningKey,
  getViewportPlacement,
  isAlongList,
  isInBridge,
  isInSafeArea,
  navigate,
} from "./navigation-menu.utils"

const { createMachine, and, not } = setup<NavigationMenuSchema>()

// a pointer that stops on a trigger it was only crossing toward the viewport switches after all
const SWITCH_REST_DELAY = 150

// moving back onto a trigger this soon after the menu closed, or while it animates out, reopens it without the delay
const REOPEN_WINDOW = 300
const PATIENT_CLICK_THRESHOLD = 500

// the open panel can mount or just unhide
const panelObserver = /* @__PURE__ */ createSharedMutationObserver({
  childList: true,
  subtree: true,
  attributeFilter: ["hidden", "data-align"],
})

export const machine = createMachine({
  props({ props }) {
    ensureProps(props, ["id"])
    return {
      dir: "ltr",
      openDelay: 50,
      closeDelay: 50,
      orientation: "horizontal",
      defaultValue: "",
      ...props,
    }
  },

  context({ prop, bindable, getRefs }) {
    return {
      layer: bindable<LayerSnapshot | null>(() => ({
        defaultValue: null,
      })),
      // value tracking
      value: bindable<string>(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        sync: true,
        onChange(value) {
          // Timers change the value outside an event, so the reason is kept in a ref
          prop("onValueChange")?.({ value, reason: getRefs().get("valueChangeReason") })
        },
      })),
      previousValue: bindable<string>(() => ({
        defaultValue: "",
        sync: true,
      })),
      activationDirection: bindable<ActivationDirection>(() => ({
        defaultValue: "none",
        sync: true,
      })),

      // viewport
      viewportSize: bindable<Size | null>(() => ({
        defaultValue: null,
        sync: true,
      })),
      hasViewport: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      currentPlacement: bindable<Placement | undefined>(() => ({
        defaultValue: undefined,
      })),
      isViewportPlaced: bindable<boolean>(() => ({
        defaultValue: false,
      })),

      triggerRect: bindable<Rect | null>(() => ({
        defaultValue: null,
        sync: true,
      })),
    }
  },

  watch({ track, action, context }) {
    // the viewport is hidden until this render commits, so focus waits for the watch
    track([() => context.get("isViewportPlaced")], () => {
      if (context.get("isViewportPlaced")) action(["flushPendingFocus"])
    })

    track([() => context.get("value")], () => {
      // a portaled viewport can mount after the machine starts
      action(["detectViewport", "restoreTabOrder", "syncTriggerRect", "listenForExitComplete", "syncDismiss"])
    })
  },

  refs() {
    return {
      // who opened the menu, and why the value last changed
      openedBy: undefined,
      valueChangeReason: undefined,
      openedAt: 0,
      pressedClosed: null,
      closedAt: 0,

      // hover
      openTimeout: Timeout.create(),
      closeTimeout: Timeout.create(),
      pointer: { from: null, at: null },
      viewportPath: null,
      bridgeCleanup: undefined,

      // viewport and focus
      placementSession: undefined,
      pendingFocus: undefined,
      focusFrame: AnimationFrame.create(),
      exitFrame: AnimationFrame.create(),

      // cleanups for work tied to the open item
      dismissCleanup: undefined,
      exitCompleteCleanup: undefined,
      triggerRectCleanup: undefined,
      tabOrderCleanup: undefined,
    }
  },

  entry: ["detectViewport", "syncTriggerRect", "listenForExitComplete", "syncDismiss"],

  exit: ["cleanupObservers", "cancelAllTimers", "cancelFocusFrame"],

  effects: ["trackViewportPlacement"],

  initialState() {
    return "idle"
  },

  on: {
    "VALUE.SET": {
      actions: ["setValue"],
    },

    "VIEWPORT.POSITION": {
      actions: ["reposition"],
    },

    "TRIGGER.POINTERENTER": [
      {
        guard: "isOpenItem",
        actions: ["recordPointer", "cancelPendingClose"],
      },
      {
        guard: and("isOpen", "isMovingToViewport"),
        actions: ["recordPointer", "cancelPendingClose", "switchOnRest"],
      },
      {
        guard: "isOpen",
        actions: ["recordPointer", "cancelPendingClose", "switchNow"],
      },
      {
        actions: ["recordPointer", "cancelPendingClose", "openOnRest"],
      },
    ],

    "TRIGGER.POINTERMOVE": [
      {
        guard: "isOpenItem",
        actions: ["recordPointer"],
      },
      {
        guard: and("isOpen", "isMovingToViewport"),
        actions: ["recordPointer", "switchOnRest"],
      },
      {
        // a switch held while the pointer moved to the viewport happens once it stops doing so
        guard: and("isOpen", "hasLeftOpenTrigger"),
        actions: ["recordPointer", "switchNow"],
      },
      {
        // a trigger pressed closed stays closed until the pointer leaves it
        guard: and("isClosed", "isPointerMoving", not("isPressedClosed")),
        actions: ["openOnRest", "recordPointer"],
      },
      {
        actions: ["recordPointer"],
      },
    ],

    "TRIGGER.POINTERLEAVE": [
      {
        // a menu opened by a press or by script stays open until dismissed
        guard: "isOpenedByHover",
        actions: ["recordPointer", "startBridge", "cancelPendingOpen", "startViewportPath"],
      },
      {
        actions: ["recordPointer", "cancelPendingOpen", "startViewportPath", "clearPressedClosed"],
      },
    ],

    "TRIGGER.CLICK": [
      {
        guard: and("isOpenItem", "isPointerClick", "isJustOpenedByHover"),
        actions: ["cancelPendingOpen", "keepOpenAfterPress"],
      },
      {
        guard: "isOpenItem",
        actions: ["cancelPendingOpen", "close", "setPressedClosed"],
      },
      {
        actions: ["cancelPendingOpen", "openByPress"],
      },
    ],

    "CONTENT.FOCUS": [
      {
        // a fresh open places the viewport anew, so focus waits for that
        guard: and("isClosed", "isClosedItem"),
        actions: [
          "cancelPendingOpen",
          "markViewportUnplaced",
          "openByPress",
          "restoreTabOrder",
          "focusFirstTabbableEl",
        ],
      },
      {
        guard: "isClosedItem",
        actions: ["cancelPendingOpen", "openByPress", "restoreTabOrder", "focusFirstTabbableEl"],
      },
      {
        actions: ["restoreTabOrder", "focusFirstTabbableEl"],
      },
    ],

    "CONTENT.BLUR": {
      actions: ["removeFromTabOrder"],
    },

    "CONTENT.POINTERENTER": {
      actions: ["cancelPendingClose", "endViewportPath"],
    },

    "CONTENT.POINTERLEAVE": {
      guard: "isOpenedByHover",
      actions: ["startBridge"],
    },

    "ITEM.NAVIGATE": {
      actions: ["focusNextLink"],
    },

    CLOSE: [
      {
        // restore focus before closing, since closing can unmount the content synchronously
        guard: "isOpen",
        actions: ["cancelPendingOpen", "focusTriggerIfFocusInside", "close", "removeFromTabOrder"],
      },
      {
        // a closed menu has nothing to close, and closing it would cut short a panel still animating out
        actions: ["cancelPendingOpen"],
      },
    ],
  },

  states: {
    idle: {},
  },

  implementations: {
    guards: {
      isOpenItem: ({ context, event }) => context.get("value") === event.value,
      isClosedItem: ({ context, event }) => event.value != null && context.get("value") !== event.value,
      isOpen: ({ context }) => context.get("value") !== "",
      hasLeftOpenTrigger: ({ refs }) => refs.get("viewportPath") != null,
      isClosed: ({ context }) => !context.get("value"),
      isPointerMoving: ({ event, refs }) => {
        const { at } = refs.get("pointer")
        if (!at) return true
        return (event.point.x - at.x) ** 2 + (event.point.y - at.y) ** 2 >= 2
      },
      isOpenedByHover: ({ refs }) => refs.get("openedBy") === "hover",
      isPointerClick: ({ event }) => !!event.pointer,
      isPressedClosed: ({ refs, event }) => refs.get("pressedClosed") === event.value,
      isJustOpenedByHover: ({ refs }) =>
        refs.get("openedBy") === "hover" && performance.now() - refs.get("openedAt") < PATIENT_CLICK_THRESHOLD,

      isMovingToViewport({ event, refs, scope, context, prop }) {
        const viewportPath = refs.get("viewportPath")
        const targetEl = dom.getViewportEl(scope) ?? dom.getContentEl(scope, context.get("value"))
        if (!viewportPath || !targetEl) return false

        if (isAlongList(getPreviousPoint(refs, event.point), event.point, prop("orientation"))) return false
        return isInSafeArea(viewportPath, event.point, targetEl.getBoundingClientRect(), prop("orientation"))
      },
    },

    effects: {
      trackViewportPlacement(params) {
        const { context, prop, watchEffect } = params
        let wasOpen = false
        return watchEffect(
          [
            () => context.get("value"),
            () => context.get("hasViewport"),
            () => prop("orientation"),
            () => prop("dir"),
            () => getPositioningKey(prop("positioning")),
          ],
          () => {
            if (!context.get("value")) {
              wasOpen = false
              return
            }
            // a switch keeps the last placement on screen; a fresh open waits for its own
            if (!wasOpen) context.set("isViewportPlaced", false)
            wasOpen = true
            if (!context.get("hasViewport")) return
            return trackViewport(params)
          },
        )
      },
    },

    actions: {
      setValue({ context, event, scope, prop, refs }) {
        refs.set("valueChangeReason", (event.src as ValueChangeReason | undefined) ?? "script")
        refs.set("openedBy", "script")
        const direction = dom.getActivationDirection(scope, context.get("value"), event.value, prop("orientation"))
        context.set("activationDirection", direction)
        context.set("value", event.value)
      },

      openByPress({ context, event, scope, prop, refs }) {
        refs.set("valueChangeReason", event.src as ValueChangeReason | undefined)
        refs.set("openedBy", "press")
        commitValue(context, scope, prop, event.value)
      },

      close(params) {
        closeMenu(params, params.event.src as ValueChangeReason | undefined)
      },

      setPressedClosed({ refs, event }) {
        refs.set("pressedClosed", event.value)
      },

      clearPressedClosed({ refs }) {
        refs.set("pressedClosed", null)
      },

      keepOpenAfterPress({ refs }) {
        refs.set("openedBy", "press")
      },

      openOnRest(params) {
        const { event, prop, refs, scope } = params
        const isReopening = dom.isPanelExiting(scope) || performance.now() - refs.get("closedAt") < REOPEN_WINDOW
        const delay = isReopening ? 0 : prop("openDelay")
        refs.get("openTimeout").start(delay, () => openByHover(params, event.value), scope.getWin())
      },

      switchNow(params) {
        const { event, refs } = params
        refs.get("openTimeout").cancel()
        openByHover(params, event.value)
      },

      switchOnRest(params) {
        const { event, refs, scope } = params
        refs.get("openTimeout").start(SWITCH_REST_DELAY, () => openByHover(params, event.value), scope.getWin())
      },

      cancelPendingOpen({ refs }) {
        refs.get("openTimeout").cancel()
      },

      startBridge,

      cancelPendingClose({ refs }) {
        stopBridge(refs)
        refs.get("closeTimeout").cancel()
      },

      recordPointer({ event, refs }) {
        const { at } = refs.get("pointer")
        // a leave and the next enter share their point, so only a move counts
        if (at && isPointEqual(at, event.point)) return

        refs.set("pointer", { from: at, at: event.point })

        const viewportPath = refs.get("viewportPath")
        if (viewportPath) refs.set("viewportPath", { ...viewportPath, lastPoint: event.point })
      },

      startViewportPath({ event, context, refs }) {
        if (context.get("value") !== event.value) return
        refs.set("viewportPath", { exitPoint: event.point, lastPoint: event.point })
      },

      endViewportPath({ refs }) {
        refs.set("viewportPath", null)
      },

      /** Clears the outgoing panel's value once it has animated out */
      listenForExitComplete({ context, scope, refs }) {
        refs.get("exitCompleteCleanup")?.()

        const previousValue = context.get("previousValue")
        if (!previousValue) return

        const previousContentEl = dom.getContentEl(scope, previousValue)
        if (previousContentEl) {
          const onExitComplete = () => context.set("previousValue", "")
          refs.set(
            "exitCompleteCleanup",
            callAll(
              addDomEvent(previousContentEl, "exitcomplete", onExitComplete),
              addDomEvent(dom.getViewportEl(scope), "exitcomplete", onExitComplete),
            ),
          )
        }

        // without an exit animation nothing sends `exitcomplete`, so check once the close has rendered
        if (!context.get("value")) {
          refs.get("exitFrame").request(() => {
            if (!context.get("value") && !dom.isPanelExiting(scope)) context.set("previousValue", "")
          }, scope.getWin())
        }
      },

      /** Dismisses the open panel on Escape, an outside press or focus leaving the menu */
      syncDismiss(params) {
        const { context, scope, refs } = params
        refs.get("dismissCleanup")?.()

        const value = context.get("value")
        if (!value) return

        if (dom.getContentEl(scope, value)) {
          refs.set("dismissCleanup", trackDismiss(params))
          return
        }

        // a panel can mount after the value changes, like one loaded on demand
        const stopWaiting = observePanels(scope, () => {
          if (!dom.getContentEl(scope, value)) return
          stopWaiting()
          refs.set("dismissCleanup", trackDismiss(params))
        })
        refs.set("dismissCleanup", stopWaiting)
      },

      syncTriggerRect({ context, scope, refs }) {
        refs.get("triggerRectCleanup")?.()

        const node = dom.getTriggerEl(scope, context.get("value"))
        if (!node) return

        const exec = () => {
          context.set("triggerRect", dom.getTriggerRect(node, dom.getIndicatorEl(scope, context.get("value"))))
        }

        const listEl = dom.getListEl(scope)
        const triggerResizeObserver = dom.trackElementsResize({
          elements: [node, listEl],
          onResize: exec,
          win: scope.getWin(),
        })
        refs.set("triggerRectCleanup", triggerResizeObserver)
      },

      focusFirstTabbableEl({ event, scope, context, refs }) {
        const focus = () => {
          const value = event.value || context.get("value")
          const candidates = dom.getTabbableEls(scope, value)
          const elements = event.side === "start" ? candidates : candidates.reverse()
          if (elements.length) dom.focusFirst(scope, elements)
        }
        // focusing an unplaced viewport would scroll to its offscreen position
        if (dom.getViewportPositionerEl(scope) && !context.get("isViewportPlaced")) {
          refs.set("pendingFocus", focus)
          return
        }
        refs.get("focusFrame").request(focus, scope.getWin())
      },

      focusNextLink({ event, scope }) {
        const activeEl = scope.getActiveElement()
        const linkEls = dom.getLinkEls(scope, event.value)
        if (activeEl == null || !linkEls.includes(activeEl)) return
        const el = navigate(linkEls, activeEl, { key: event.key, loop: false })
        el?.focus()
      },

      focusTriggerIfFocusInside({ event, scope, context }) {
        const value = event.value ?? context.get("value")
        const contentEl = dom.getContentEl(scope, value)
        if (!contains(contentEl, scope.getActiveElement())) return
        dom.getTriggerEl(scope, value)?.focus()
      },

      removeFromTabOrder({ event, scope, refs, context }) {
        const value = event.value ?? context.get("value")
        const candidates = dom.getTabbableEls(scope, value)
        if (candidates.length) refs.set("tabOrderCleanup", dom.removeFromTabOrder(candidates))
      },

      markViewportUnplaced({ context }) {
        context.set("isViewportPlaced", false)
      },

      flushPendingFocus(params) {
        flushPendingFocus(params)
      },

      restoreTabOrder({ refs }) {
        refs.get("tabOrderCleanup")?.()
      },

      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },

      cancelAllTimers({ refs }) {
        stopBridge(refs)
        refs.get("closeTimeout").cancel()
        refs.get("openTimeout").cancel()
        refs.get("exitFrame").cancel()
      },

      cleanupObservers({ refs }) {
        refs.get("dismissCleanup")?.()
        refs.get("triggerRectCleanup")?.()
        refs.get("tabOrderCleanup")?.()
        refs.get("exitCompleteCleanup")?.()
      },

      detectViewport({ context, scope }) {
        context.set("hasViewport", !!dom.getViewportEl(scope))
      },

      reposition({ refs }) {
        refs.get("placementSession")?.update()
      },
    },
  },
})

/* -----------------------------------------------------------------------------
 * Shared viewport placement
 * -----------------------------------------------------------------------------*/

/** Places the viewport against the open item's trigger, once its parts have committed */
function trackViewport(params: Params<NavigationMenuSchema>) {
  const { context, scope, refs } = params
  const value = context.get("value")
  const frame = AnimationFrame.create()
  let placed: { nodes: dom.ViewportNodes; align: string | undefined } | undefined
  let stopPlacing: VoidFunction | undefined

  // places once the parts are in, and again when one is replaced or the align changes
  const sync = () => {
    const nodes = dom.getViewportNodes(scope, value)

    // a removed part leaves nothing to anchor to, so hide until one comes back
    if (!nodes) {
      if (!placed) return
      stopPlacing?.()
      stopPlacing = undefined
      placed = undefined
      context.set("isViewportPlaced", false)
      return
    }

    const align = dom.getViewportAlign(nodes)
    if (placed && isSameNodes(placed.nodes, nodes) && placed.align === align) return

    stopPlacing?.()
    placed = { nodes, align }
    stopPlacing = placeViewport(params, nodes)
  }

  // effects run after the commit, so a switch usually places in the same frame
  sync()
  if (!placed) frame.request(() => sync(), scope.getWin())

  const stopObserving = observePanels(scope, () => frame.request(() => sync(), scope.getWin()))

  return () => {
    frame.cancel()
    stopObserving()
    stopPlacing?.()
    // a re-run for the same panel, like when the viewport is first detected, still owes its focus
    if (context.get("value") !== value) refs.set("pendingFocus", undefined)
  }
}

/** Watches the root and, when it's portaled out of it, the viewport positioner, for panels mounting or unhiding */
function observePanels(scope: Scope, onChange: VoidFunction) {
  const rootEl = dom.getRootEl(scope)
  const positionerEl = dom.getViewportPositionerEl(scope)
  const els = [rootEl, positionerEl && !contains(rootEl, positionerEl) ? positionerEl : null]
  const stops = els.map((el) => (el ? panelObserver.observe(el, onChange) : undefined))
  return () => stops.forEach((stop) => stop?.())
}

function isSameNodes(a: dom.ViewportNodes, b: dom.ViewportNodes) {
  return (
    a.triggerEl === b.triggerEl &&
    a.contentEl === b.contentEl &&
    a.viewportEl === b.viewportEl &&
    a.positionerEl === b.positionerEl
  )
}

function placeViewport(params: Params<NavigationMenuSchema>, nodes: dom.ViewportNodes) {
  const { context, prop, refs } = params
  const { triggerEl, contentEl, positionerEl } = nodes
  const positioning = prop("positioning")

  // `autoUpdate` repositions when the rendered size reaches the positioner
  setViewportSize(context, dom.getViewportSize(nodes))

  const placement = getPlacement(triggerEl, positionerEl, {
    ...positioning,
    placement: getViewportPlacement({
      placement: positioning?.placement,
      orientation: prop("orientation"),
      dir: prop("dir"),
      align: dom.getViewportAlign(nodes),
    }),
    onComplete(data) {
      context.set("currentPlacement", data.placement)
      context.set("isViewportPlaced", true)
      positioning?.onComplete?.(data)
    },
  })
  refs.set("placementSession", placement)

  const stopObserving = resizeObserverBorderBox.observe(contentEl, () => {
    if (setViewportSize(context, dom.getViewportSize(nodes))) placement.update()
  })

  return () => {
    stopObserving()
    placement()
    refs.set("placementSession", undefined)
  }
}

/** Returns whether the size changed */
function setViewportSize(context: Params<NavigationMenuSchema>["context"], size: Size) {
  const current = context.get("viewportSize")
  if (current?.width === size.width && current?.height === size.height) return false
  context.set("viewportSize", size)
  return true
}

function flushPendingFocus({ refs, scope }: Params<NavigationMenuSchema>) {
  const focus = refs.get("pendingFocus")
  if (!focus) return
  refs.set("pendingFocus", undefined)
  refs.get("focusFrame").request(focus, scope.getWin())
}

/** Dismisses the open panel on Escape, an outside press or focus leaving the menu */
function trackDismiss(params: Params<NavigationMenuSchema>) {
  const { context, scope, send } = params

  const getContentEl = () => {
    return dom.getViewportEl(scope) || dom.getContentEl(scope, context.get("value"))
  }

  return trackDismissableElement(getContentEl, {
    defer: true,
    onLayerChange(layer) {
      context.set("layer", layer)
    },
    getRootNode: scope.getRootNode,
    // without an opener the layer nests under whatever layer is on top, like another open menu
    getOpeningElement: () => dom.getTriggerEl(scope, context.get("value")),
    dismissable({ reason, target }) {
      const el = target as HTMLElement
      if (reason === "focus-outside") {
        if (el.matches("[data-navigation-menu-trigger]") || el.matches("[data-trigger-proxy]")) return false
        // the content blurs even when focus stays in the menu, which then stays open
        send({ type: "CONTENT.BLUR" })
        return !contains(dom.getRootEl(scope), el)
      }
      if (reason === "interact-outside") {
        const isTrigger = dom.getTriggerEls(scope).some((node) => node.contains(el))
        return !isTrigger && !contains(dom.getViewportEl(scope), el)
      }
      return true
    },
    onDismiss({ reason }) {
      send({ type: "CLOSE", value: context.get("value"), src: reason })
    },
  })
}

/* -----------------------------------------------------------------------------
 * Hover: the bridge to the viewport, the close timer and switching
 * -----------------------------------------------------------------------------*/

/** Closes once the pointer leaves the area spanning the open trigger and the viewport */
function startBridge(params: Params<NavigationMenuSchema>) {
  const { event, refs, scope, context, prop } = params
  stopBridge(refs)
  if (prop("disablePointerLeaveClose")) return

  // measured on every move, since the viewport may still be gliding after a switch
  const isInside = (point: Point) => {
    const value = context.get("value")
    const triggerEl = dom.getTriggerEl(scope, value)
    const panelEl = dom.getViewportEl(scope) ?? dom.getContentEl(scope, value)
    if (!triggerEl || !panelEl) return false
    return isInBridge(triggerEl.getBoundingClientRect(), panelEl.getBoundingClientRect(), point)
  }

  if (!event.point || !isInside(event.point)) return scheduleClose(params)

  const leave = () => {
    stopBridge(refs)
    scheduleClose(params)
  }

  const doc = scope.getDoc()
  const stopMove = addGlobalEvent<PointerEvent>(doc, "pointermove", (moveEvent) => {
    if (isInside({ x: moveEvent.clientX, y: moveEvent.clientY })) return
    leave()
  })
  const stopLeave = addGlobalEvent(doc.documentElement, "pointerleave", leave)

  refs.set("bridgeCleanup", callAll(stopMove, stopLeave))
}

function stopBridge(refs: Params<NavigationMenuSchema>["refs"]) {
  refs.get("bridgeCleanup")?.()
  refs.set("bridgeCleanup", undefined)
}

function scheduleClose(params: Params<NavigationMenuSchema>) {
  const { refs, context, prop, scope } = params
  refs.get("closeTimeout").start(
    prop("closeDelay"),
    () => {
      // closing would take the focus of someone working inside the panel
      const panelEl = dom.getViewportEl(scope) ?? dom.getContentEl(scope, context.get("value"))
      if (contains(panelEl, scope.getActiveElement())) return
      closeMenu(params, "trigger-hover")
    },
    scope.getWin(),
  )
}

/** The one way the menu closes, by hover or by dismissal */
function closeMenu(params: Params<NavigationMenuSchema>, reason: ValueChangeReason | undefined) {
  const { context, refs } = params
  stopBridge(refs)
  refs.set("viewportPath", null)
  refs.set("openedBy", undefined)
  refs.set("closedAt", performance.now())
  refs.set("valueChangeReason", reason)
  context.set("activationDirection", "none")
  // the closing panel stays in the viewport while it exits
  context.set("previousValue", context.get("value"))
  context.set("value", "")
}

function openByHover(params: Params<NavigationMenuSchema>, value: string) {
  const { context, scope, prop, refs } = params
  stopBridge(refs)
  refs.set("viewportPath", null)
  refs.set("openedBy", "hover")
  refs.set("openedAt", performance.now())
  refs.set("valueChangeReason", "trigger-hover")
  commitValue(context, scope, prop, value)
}

/** The point before this one; a leave and the next enter share a point */
function getPreviousPoint(refs: Params<NavigationMenuSchema>["refs"], point: Point) {
  const { from, at } = refs.get("pointer")
  if (at && isPointEqual(at, point)) return from
  return at
}

function commitValue(
  context: Params<NavigationMenuSchema>["context"],
  scope: Scope,
  prop: Params<NavigationMenuSchema>["prop"],
  value: string,
) {
  const previousValue = context.get("value")
  context.set("activationDirection", dom.getActivationDirection(scope, previousValue, value, prop("orientation")))
  context.set("previousValue", previousValue)
  context.set("value", value)
}
