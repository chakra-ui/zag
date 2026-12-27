import { ariaHidden } from "@zag-js/aria-hidden"
import { createGuards, createMachine, type Params } from "@zag-js/core"
import { trackDismissableElement } from "@zag-js/dismissable"
import {
  addDomEvent,
  AnimationFrame,
  getComputedStyle,
  getInitialFocus,
  isFocusOutside,
  raf,
  resizeObserverBorderBox,
  returnFocusTo,
  trackRenderedParts,
  waitForElement,
} from "@zag-js/dom-query"
import { trapFocus } from "@zag-js/focus-trap"
import { preventBodyScroll } from "@zag-js/remove-scroll"
import { isEqual, noop } from "@zag-js/utils"
import * as dom from "./drawer.dom"
import { drawerRegistry } from "./drawer.registry"
import type { DrawerSchema, NestedDrawerMetrics, ResolvedSnapPoint } from "./drawer.types"
import {
  DrawerSwipeSession,
  getSwipeDirectionSize,
  hasOpeningSwipeIntent,
  resolveSwipeDirection,
  resolveSwipeProgress,
} from "./utils/drawer-session"
import { isVerticalSwipeDirection } from "./utils/session"
import { dedupeSnapPoints, resolveSnapPoint } from "./utils/snap-point"

const { and } = createGuards<DrawerSchema>()

const getActiveSnapOffset = (context: Params<DrawerSchema>["context"]) =>
  context.get("resolvedActiveSnapPoint")?.offset ?? 0

const hasRemSnapPoints = (snapPoints: Array<number | string>) =>
  snapPoints.some((snapPoint) => typeof snapPoint === "string" && snapPoint.trim().endsWith("rem"))

const DEFAULT_SNAP_POINTS = [1]

const initialNestedMetrics: NestedDrawerMetrics = {
  status: "idle",
  count: 0,
  height: 0,
  frontmostHeight: 0,
  open: false,
  swiping: false,
  swipeProgress: 0,
}

export const machine = createMachine<DrawerSchema>({
  props({ props, scope }) {
    const alertDialog = props.role === "alertdialog"
    const initialFocusEl: any = alertDialog ? () => dom.getCloseTriggerEl(scope) : undefined
    const modal = typeof props.modal === "boolean" ? props.modal : true
    const snapPoints = props.snapPoints ?? DEFAULT_SNAP_POINTS

    return {
      modal,
      trapFocus: modal,
      preventScroll: modal,
      closeOnInteractOutside: true,
      closeOnEscape: true,
      restoreFocus: true,
      role: "dialog",
      initialFocusEl,
      snapPoints,
      defaultSnapPoint: props.defaultSnapPoint ?? snapPoints[0] ?? null,
      swipeDirection: "down",
      snapToSequentialPoints: false,
      swipeVelocityThreshold: 500,
      closeThreshold: 0.5,
      preventDragOnScroll: true,
      ...props,
    }
  },

  context({ bindable, prop, scope }) {
    return {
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
      dragOffset: bindable<number | null>(() => ({
        defaultValue: null,
      })),
      snapPoint: bindable<number | string | null>(() => ({
        defaultValue: prop("defaultSnapPoint"),
        value: prop("snapPoint"),
        onChange(snapPoint) {
          return prop("onSnapPointChange")?.({ snapPoint })
        },
      })),
      resolvedActiveSnapPoint: bindable<ResolvedSnapPoint | null>(() => ({
        defaultValue: null,
      })),
      contentSize: bindable<number | null>(() => ({
        defaultValue: null,
      })),
      viewportSize: bindable<number>(() => ({
        defaultValue: 0,
      })),
      rootFontSize: bindable<number>(() => ({
        defaultValue: 16,
      })),
      swipeStrength: bindable<number>(() => ({
        defaultValue: 1,
      })),
      rendered: bindable<{ title: boolean; description: boolean }>(() => ({
        defaultValue: { title: true, description: true },
      })),
      nestedMetrics: bindable<NestedDrawerMetrics>(() => ({
        defaultValue: initialNestedMetrics,
        isEqual,
      })),
    }
  },

  refs({ prop }) {
    return {
      focusFrame: AnimationFrame.create(),
      swipeSession: new DrawerSwipeSession({
        preventDragOnScroll: () => prop("preventDragOnScroll"),
      }),
      snapBackFrame: AnimationFrame.create(),
      returnFocusEl: null,
    }
  },

  computed: {
    drawerId({ prop, scope }) {
      return String(prop("id") ?? scope.id)
    },

    physicalSwipeDirection({ prop }) {
      return resolveSwipeDirection(prop("swipeDirection"), prop("dir"))
    },

    resolvedSnapPoints({ context, prop }) {
      const contentSize = context.get("contentSize")
      const viewportSize = context.get("viewportSize")
      const rootFontSize = context.get("rootFontSize")

      if (contentSize === null) return []

      const points = prop("snapPoints")
        .map((snapPoint) => resolveSnapPoint(snapPoint, { contentSize, viewportSize, rootFontSize }))
        .filter((point): point is ResolvedSnapPoint => point !== null)

      return dedupeSnapPoints(points)
    },
  },

  watch({ track, context, prop, action, computed }) {
    track(
      [
        () => context.get("snapPoint"),
        () => context.get("contentSize"),
        () => context.get("viewportSize"),
        () => context.get("rootFontSize"),
        () => prop("snapPoints").join("|"),
      ],
      () => {
        const snapPoint = context.get("snapPoint")
        const contentSize = context.get("contentSize")
        const viewportSize = context.get("viewportSize")
        const rootFontSize = context.get("rootFontSize")

        if (snapPoint === null || contentSize === null) {
          context.set("resolvedActiveSnapPoint", null)
          return
        }

        const resolvedPoints = computed("resolvedSnapPoints")
        const matchedPoint = resolvedPoints.find((point) => Object.is(point.value, snapPoint))
        if (matchedPoint) {
          context.set("resolvedActiveSnapPoint", matchedPoint)
          return
        }

        const resolvedActiveSnapPoint = resolveSnapPoint(snapPoint, { contentSize, viewportSize, rootFontSize })

        if (resolvedActiveSnapPoint) {
          context.set("resolvedActiveSnapPoint", resolvedActiveSnapPoint)
          return
        }

        const fallbackPoint = resolvedPoints[0]
        if (!fallbackPoint) {
          context.set("resolvedActiveSnapPoint", null)
          return
        }

        context.set("snapPoint", fallbackPoint.value)
        context.set("resolvedActiveSnapPoint", fallbackPoint)
      },
    )

    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })

    track(
      [() => context.get("dragOffset"), () => context.get("contentSize"), () => getActiveSnapOffset(context)],
      () => {
        action(["syncDrawerStack"])
      },
    )
  },

  exit: ["cancelFocusFrame"],

  initialState({ prop }) {
    const open = prop("open") || prop("defaultOpen")
    return open ? "open" : "closed"
  },

  on: {
    "SNAP_POINT.SET": {
      actions: ["setSnapPoint"],
    },
  },

  states: {
    open: {
      tags: ["open"],
      entry: ["setReturnFocusEl", "setInitialFocus", "deferClearDragOffset"],
      effects: [
        "trackRenderedElements",
        "trackDismissableElement",
        "preventScroll",
        "trapFocus",
        "hideContentBelow",
        "trackPointerMove",
        "trackSizeMeasurements",
        "trackNestedDrawerMetrics",
        "trackDrawerStack",
      ],
      on: {
        "TRIGGER_VALUE.SET": {
          actions: ["setTriggerValue"],
        },
        "CONTROLLED.CLOSE": {
          target: "closing",
          actions: ["clearSwipeOpenAnimation", "cancelSnapBack", "setFinalFocus"],
        },
        POINTER_DOWN: {
          actions: ["setPointerStart", "cancelSnapBack"],
        },
        POINTER_MOVE: [
          {
            guard: "isDragging",
            actions: ["setDragOffset"],
          },
          {
            guard: "shouldStartDragging",
            actions: ["setRegistrySwiping", "setDragOffset"],
          },
        ],
        SNAP_BACK: {
          guard: "isDragging",
          actions: ["deferClearDragOffset", "resetSwipeStrength"],
        },
        POINTER_UP: [
          {
            guard: and("shouldCloseOnSwipe", "isOpenControlled"),
            actions: [
              "clearRegistrySwiping",
              "clearPointerStart",
              "setDismissSwipeStrength",
              "invokeOnClose",
              "scheduleSnapBack",
            ],
          },
          {
            guard: "shouldCloseOnSwipe",
            target: "closing",
            actions: ["clearSwipeOpenAnimation", "clearRegistrySwiping", "setDismissSwipeStrength", "setFinalFocus"],
          },
          {
            guard: "isDragging",
            actions: [
              "clearRegistrySwiping",
              "suppressBackdropAnimation",
              "setSnapSwipeStrength",
              "setClosestSnapPoint",
              "clearPointerStart",
              "clearDragOffset",
              "clearVelocityTracking",
            ],
          },
          {
            actions: ["clearRegistrySwiping", "clearPointerStart", "clearDragOffset", "clearVelocityTracking"],
          },
        ],
        POINTER_CANCEL: [
          {
            guard: "isDragging",
            actions: ["clearRegistrySwiping", "clearPointerStart", "clearDragOffset", "clearVelocityTracking"],
          },
          {
            actions: ["clearRegistrySwiping", "clearPointerStart", "clearVelocityTracking"],
          },
        ],
        CLOSE: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "closing",
            actions: ["clearSwipeOpenAnimation", "resetSwipeStrength", "invokeOnClose", "setFinalFocus"],
          },
        ],
      },
    },

    closing: {
      entry: ["cancelSnapBack"],
      effects: ["trackExitAnimation"],
      on: {
        "CONTROLLED.OPEN": {
          target: "open",
        },
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["setTriggerValue", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setTriggerValue", "invokeOnOpen"],
          },
        ],
        "TRIGGER_VALUE.SET": {
          target: "open",
          actions: ["setTriggerValue", "invokeOnOpen"],
        },
        ANIMATION_END: {
          target: "closed",
          actions: [
            "invokeOnClose",
            "clearPointerStart",
            "clearDragOffset",
            "clearActiveSnapPoint",
            "clearResolvedActiveSnapPoint",
            "clearSizeMeasurements",
            "clearVelocityTracking",
          ],
        },
      },
    },

    "swipe-area-dragging": {
      tags: ["closed"],
      effects: ["trackSwipeOpenPointerMove"],
      on: {
        POINTER_MOVE: {
          guard: "hasSwipeIntent",
          target: "swiping-open",
        },
        POINTER_UP: {
          target: "closed",
          actions: ["clearPointerStart", "clearVelocityTracking"],
        },
        POINTER_CANCEL: {
          target: "closed",
          actions: ["clearPointerStart", "clearVelocityTracking"],
        },
      },
    },

    "swiping-open": {
      tags: ["open"],
      effects: ["trackSwipeOpenPointerMove", "trackSizeMeasurements"],
      on: {
        POINTER_MOVE: {
          actions: ["setSwipeOpenDragOffset"],
        },
        POINTER_UP: [
          {
            guard: and("shouldOpenOnSwipe", "isOpenControlled"),
            actions: ["clearPointerStart", "invokeOnOpen"],
          },
          {
            guard: "shouldOpenOnSwipe",
            target: "open",
            actions: ["clearPointerStart", "invokeOnOpen"],
          },
          {
            target: "closed",
            actions: ["clearPointerStart", "clearDragOffset", "clearSizeMeasurements"],
          },
        ],
        POINTER_CANCEL: {
          target: "closed",
          actions: ["clearPointerStart", "clearDragOffset", "clearSizeMeasurements", "clearVelocityTracking"],
        },
        "CONTROLLED.OPEN": {
          target: "open",
        },
        CLOSE: {
          target: "closed",
          actions: ["clearPointerStart", "clearDragOffset", "clearSizeMeasurements"],
        },
      },
    },

    closed: {
      tags: ["closed"],
      on: {
        "CONTROLLED.OPEN": {
          target: "open",
        },
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["setTriggerValue", "invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setTriggerValue", "invokeOnOpen"],
          },
        ],
        "SWIPE_AREA.START": {
          target: "swipe-area-dragging",
          actions: ["setPointerStart"],
        },
      },
    },
  },

  implementations: {
    guards: {
      isOpenControlled: ({ prop }) => prop("open") !== undefined,

      isDragging({ context }) {
        return context.get("dragOffset") !== null
      },

      shouldStartDragging({ computed, prop, refs, event, scope }) {
        const swipeSession = refs.get("swipeSession")
        return swipeSession.canStartDrag(
          event.point,
          event.target,
          dom.getContentEl(scope),
          prop("preventDragOnScroll"),
          computed("physicalSwipeDirection"),
        )
      },

      shouldCloseOnSwipe({ prop, context, computed, refs }) {
        // In sequential mode, let findClosestSnapPoint handle dismiss decisions
        if (prop("snapToSequentialPoints")) return false
        const swipeSession = refs.get("swipeSession")
        return swipeSession.shouldDismissOnRelease(
          context.get("contentSize"),
          computed("resolvedSnapPoints"),
          getActiveSnapOffset(context),
        )
      },

      hasSwipeIntent({ refs, computed, event }) {
        const swipeSession = refs.get("swipeSession")
        const start = swipeSession.getSwipeStart()
        if (!start || !event.point) return false
        return hasOpeningSwipeIntent(start, event.point, computed("physicalSwipeDirection"))
      },

      shouldOpenOnSwipe({ context, refs, prop }) {
        const swipeSession = refs.get("swipeSession")
        return swipeSession.shouldOpenOnRelease(
          context.get("contentSize"),
          prop("swipeVelocityThreshold"),
          prop("closeThreshold"),
        )
      },
    },

    actions: {
      setReturnFocusEl({ refs, scope }) {
        // Read on the next frame, like a focus trap, so an opener that closes (e.g. a menu) has restored focus first
        raf(() => refs.set("returnFocusEl", scope.getActiveElement()))
      },

      setFinalFocus({ event, prop, refs, scope, context }) {
        // A focus trap returns focus on its own
        if (prop("trapFocus") || !prop("restoreFocus")) return
        const restoreFocus = event.restoreFocus ?? event.previousEvent?.restoreFocus
        if (restoreFocus === false) return

        const contentEl = dom.getContentEl(scope)
        const returnFocusEl =
          dom.getReturnFocusEl(scope, {
            finalFocusEl: prop("finalFocusEl"),
            triggerValue: context.get("triggerValue"),
          }) ?? refs.get("returnFocusEl")

        refs.get("focusFrame").request(() => {
          // Don't take focus back from an element the user moved to
          if (isFocusOutside(scope.getActiveElement(), [contentEl])) return
          returnFocusTo(returnFocusEl, { preventScroll: true })
        })
      },

      setInitialFocus({ prop, scope, refs }) {
        // In modal mode, trapFocus handles initial focus
        if (prop("trapFocus")) return
        refs.get("focusFrame").request(() => {
          const element = getInitialFocus({
            root: dom.getContentEl(scope),
            getInitialEl: prop("initialFocusEl"),
          })
          if (!element) return
          element.focus({ preventScroll: true })
        })
      },
      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },

      deferClearDragOffset({ context, refs, scope }) {
        const dragOffset = context.get("dragOffset")
        if (dragOffset === null) return

        const contentEl = dom.getContentEl(scope)
        const backdropEl = dom.getBackdropEl(scope)

        // Suppress CSS entry animations so they don't replay from initial state.
        // The CSS transition will smoothly animate from release position to fully open.
        if (contentEl) contentEl.style.setProperty("animation", "none", "important")
        if (backdropEl) backdropEl.style.setProperty("animation", "none", "important")

        raf(() => {
          refs.get("swipeSession").resetDragOffset()
          context.set("dragOffset", null)
        })
      },

      suppressBackdropAnimation({ scope }) {
        const backdropEl = dom.getBackdropEl(scope)
        if (!backdropEl) return
        // Keep override until drawer closes (clearSwipeOpenAnimation handles cleanup)
        backdropEl.style.setProperty("animation", "none", "important")
      },

      clearSwipeOpenAnimation({ scope }) {
        const contentEl = dom.getContentEl(scope)
        const backdropEl = dom.getBackdropEl(scope)
        if (contentEl) contentEl.style.removeProperty("animation")
        if (backdropEl) backdropEl.style.removeProperty("animation")
      },

      setTriggerValue({ context, event }) {
        if (event.value === undefined) return
        context.set("triggerValue", event.value)
      },

      invokeOnOpen({ prop }) {
        prop("onOpenChange")?.({ open: true })
      },

      invokeOnClose({ prop }) {
        prop("onOpenChange")?.({ open: false })
      },

      setSnapPoint({ context, event }) {
        context.set("snapPoint", event.snapPoint)
      },

      setPointerStart({ event, refs }) {
        refs.get("swipeSession").beginSwipe(event.point, event.target)
      },

      setDragOffset({ context, event, refs, computed }) {
        const swipeSession = refs.get("swipeSession")
        const physicalSwipeDirection = event.swipeDirection ?? computed("physicalSwipeDirection")
        swipeSession.setDragOffset(event.point, getActiveSnapOffset(context), physicalSwipeDirection)
        context.set("dragOffset", swipeSession.getDragOffset())
      },

      setSwipeOpenDragOffset({ context, event, refs, computed }) {
        const swipeSession = refs.get("swipeSession")
        const contentSize = context.get("contentSize")
        if (!contentSize) return
        swipeSession.setSwipeOpenOffset(event.point, contentSize, computed("physicalSwipeDirection"))
        context.set("dragOffset", swipeSession.getDragOffset())
      },

      setClosestSnapPoint({ computed, context, refs, prop, send }) {
        const snapPoints = computed("resolvedSnapPoints")
        const contentSize = context.get("contentSize")
        const viewportSize = context.get("viewportSize")
        const rootFontSize = context.get("rootFontSize")

        if (!snapPoints.length || contentSize === null) return

        const swipeSession = refs.get("swipeSession")
        const closestSnapPoint = swipeSession.resolveSnapPointOnRelease(
          snapPoints,
          context.get("resolvedActiveSnapPoint"),
          prop("snapToSequentialPoints"),
          contentSize,
        )

        // null means dismiss (sequential mode determined closing is closer)
        if (closestSnapPoint === null) {
          send({ type: "CLOSE" })
          return
        }

        context.set("snapPoint", closestSnapPoint)

        const resolved = resolveSnapPoint(closestSnapPoint, { contentSize, viewportSize, rootFontSize })
        context.set("resolvedActiveSnapPoint", resolved)
      },

      clearDragOffset({ context, refs }) {
        refs.get("swipeSession").resetDragOffset()
        context.set("dragOffset", null)
      },

      clearActiveSnapPoint({ context }) {
        context.set("snapPoint", context.initial("snapPoint"))
      },

      clearSizeMeasurements({ context }) {
        context.set("contentSize", null)
        context.set("viewportSize", 0)
        context.set("rootFontSize", 16)
        context.set("nestedMetrics", initialNestedMetrics)
      },

      clearResolvedActiveSnapPoint({ context }) {
        context.set("resolvedActiveSnapPoint", null)
      },

      clearPointerStart({ refs }) {
        refs.get("swipeSession").clearSwipeStart()
      },

      clearVelocityTracking({ refs }) {
        refs.get("swipeSession").resetVelocity()
      },

      setSnapSwipeStrength({ context, refs, computed, prop }) {
        const swipeSession = refs.get("swipeSession")
        const snapPoints = computed("resolvedSnapPoints")
        const contentSize = context.get("contentSize")
        const closestSnapPoint = swipeSession.resolveSnapPointOnRelease(
          snapPoints,
          context.get("resolvedActiveSnapPoint"),
          prop("snapToSequentialPoints"),
          contentSize ?? 0,
        )
        if (closestSnapPoint === null) return
        const viewportSize = context.get("viewportSize")
        const rootFontSize = context.get("rootFontSize")
        const resolved = resolveSnapPoint(closestSnapPoint, {
          contentSize: contentSize ?? 0,
          viewportSize,
          rootFontSize,
        })
        const restOffset = getActiveSnapOffset(context)
        context.set("swipeStrength", swipeSession.getSwipeStrength(resolved?.offset ?? 0, restOffset))
      },

      setDismissSwipeStrength({ context, refs }) {
        const swipeSession = refs.get("swipeSession")
        const contentSize = context.get("contentSize")
        const restOffset = getActiveSnapOffset(context)
        context.set("swipeStrength", swipeSession.getSwipeStrength(contentSize ?? 0, restOffset))
      },

      resetSwipeStrength({ context }) {
        context.set("swipeStrength", 1)
      },

      scheduleSnapBack({ refs, send, prop }) {
        // Skip when an `onOpenChange` handler can drive the close; wait for `CONTROLLED.CLOSE`
        // instead so an async `open` setter doesn't get flicker from a racing snap-back.
        if (prop("onOpenChange") != null) return
        refs.get("snapBackFrame").request(() => {
          send({ type: "SNAP_BACK" })
        })
      },

      cancelSnapBack({ refs }) {
        refs.get("snapBackFrame").cancel()
      },

      setRegistrySwiping({ computed }) {
        drawerRegistry.setSwiping(computed("drawerId"), true)
      },

      clearRegistrySwiping({ computed }) {
        drawerRegistry.setSwiping(computed("drawerId"), false)
      },

      toggleVisibility({ event, send, prop }) {
        send({ type: prop("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE", previousEvent: event })
      },

      syncDrawerStack({ context, prop, computed }) {
        const contentSize = context.get("contentSize")
        if (contentSize === null) return

        const dragOffset = context.get("dragOffset")
        const snapPointOffset = getActiveSnapOffset(context)
        const progress = resolveSwipeProgress(contentSize, dragOffset, snapPointOffset)
        const id = computed("drawerId")

        // Sync to registry for nested drawer metrics
        if (dragOffset !== null) {
          // Relative to the snap point, so drawers behind don't jump when the drag starts
          const swiped = resolveSwipeProgress(contentSize - snapPointOffset, dragOffset - snapPointOffset, 0)
          drawerRegistry.setSwipeProgress(id, swiped)
        }

        const stack = prop("stack")
        if (!stack) return

        stack.setHeight(id, contentSize)
        stack.setSwipe(id, dragOffset !== null, progress)
      },
    },

    effects: {
      trackRenderedElements({ context, scope }) {
        return trackRenderedParts({
          getContainerEl: () => dom.getContentEl(scope),
          getRootNode: () => scope.getRootNode(),
          parts: { title: () => dom.getTitleEl(scope), description: () => dom.getDescriptionEl(scope) },
          onChange: (rendered) => context.set("rendered", rendered),
        })
      },

      trackDrawerStack({ context, prop, computed }) {
        const stack = prop("stack")
        if (!stack) return

        const id = computed("drawerId")
        stack.register(id)
        stack.setOpen(id, true)

        const sync = () => {
          const contentSize = context.get("contentSize")
          const dragOffset = context.get("dragOffset")
          const snapPointOffset = getActiveSnapOffset(context)
          stack.setHeight(id, contentSize ?? 0)
          stack.setSwipe(id, dragOffset !== null, resolveSwipeProgress(contentSize, dragOffset, snapPointOffset))
        }

        sync()

        return () => {
          stack.setSwipe(id, false, 0)
          stack.setOpen(id, false)
          stack.unregister(id)
        }
      },

      trackDismissableElement({ scope, prop, send }) {
        const getContentEl = () => dom.getContentEl(scope)
        let restoreFocus = true
        return trackDismissableElement(getContentEl, {
          type: "drawer",
          defer: true,
          getRootNode: scope.getRootNode,
          pointerBlocking: prop("modal"),
          layerStyleTargets: [() => dom.getBackdropEl(scope), () => dom.getPositionerEl(scope)],
          exclude: [dom.getTriggerEl(scope), ...dom.getTriggerEls(scope)].filter(Boolean) as HTMLElement[],
          onInteractOutside(event) {
            prop("onInteractOutside")?.(event)
            if (!prop("closeOnInteractOutside")) {
              event.preventDefault()
            }
            // Keep focus on what the user pressed outside
            restoreFocus = !(event.detail.focusable || event.detail.contextmenu)
          },
          onFocusOutside: prop("onFocusOutside"),
          onEscapeKeyDown(event) {
            prop("onEscapeKeyDown")?.(event)
            if (!prop("closeOnEscape")) {
              event.preventDefault()
            }
          },
          onPointerDownOutside: prop("onPointerDownOutside"),
          onRequestDismiss: prop("onRequestDismiss"),
          onDismiss() {
            send({ type: "CLOSE", src: "interact-outside", restoreFocus })
          },
        })
      },

      preventScroll({ scope, prop }) {
        if (!prop("preventScroll")) return
        return preventBodyScroll(scope.getDoc())
      },

      trapFocus({ scope, prop, context }) {
        if (!prop("trapFocus")) return
        const contentEl = () => dom.getContentEl(scope)
        return trapFocus(contentEl, {
          preventScroll: true,
          returnFocusOnDeactivate: !!prop("restoreFocus"),
          initialFocus: () =>
            getInitialFocus({
              root: dom.getContentEl(scope),
              getInitialEl: prop("initialFocusEl"),
            }),
          setReturnFocus: (el) =>
            dom.getReturnFocusEl(scope, {
              finalFocusEl: prop("finalFocusEl"),
              triggerValue: context.get("triggerValue"),
            }) ?? el,
          getShadowRoot: true,
          getRootNode: scope.getRootNode,
        })
      },

      hideContentBelow({ scope, prop }) {
        if (!prop("modal")) return
        const getElements = () => [dom.getContentEl(scope)]
        return ariaHidden(getElements, { defer: true })
      },

      trackPointerMove({ scope, send, refs, computed }) {
        return refs.get("swipeSession").bindDragTracking({
          getDoc: () => scope.getDoc(),
          getContentEl: () => dom.getContentEl(scope),
          getSwipeAreaEl: () => dom.getSwipeAreaEl(scope),
          swipeDirection: computed("physicalSwipeDirection"),
          onMove(details) {
            send({ type: "POINTER_MOVE", ...details })
          },
          onEnd(details) {
            send({ type: "POINTER_UP", ...details })
          },
          onCancel() {
            send({ type: "POINTER_CANCEL" })
          },
        })
      },

      trackSizeMeasurements({ context, scope, computed, prop }) {
        const doc = scope.getDoc()
        const html = doc.documentElement
        const shouldMeasureRootFontSize = hasRemSnapPoints(prop("snapPoints"))

        return waitForContentEl(scope, (contentEl) => {
          const updateSize = () => {
            const direction = computed("physicalSwipeDirection")
            const rect = contentEl.getBoundingClientRect()
            const viewportSize = isVerticalSwipeDirection(direction) ? html.clientHeight : html.clientWidth

            context.set("contentSize", getSwipeDirectionSize(rect, direction))
            context.set("viewportSize", viewportSize)
            if (shouldMeasureRootFontSize) {
              const rootFontSize = Number.parseFloat(getComputedStyle(html).fontSize)
              if (Number.isFinite(rootFontSize)) {
                context.set("rootFontSize", rootFontSize)
              }
            }
          }

          updateSize()

          const cleanups = [
            resizeObserverBorderBox.observe(contentEl, updateSize),
            addDomEvent(scope.getWin(), "resize", updateSize),
          ]
          return () => cleanups.forEach((cleanup) => cleanup?.())
        })
      },

      trackNestedDrawerMetrics({ scope, computed, context }) {
        return waitForContentEl(scope, (contentEl) => {
          const id = computed("drawerId")

          drawerRegistry.register(id, contentEl)

          let cancelSettle: VoidFunction | undefined

          const sync = (settled = false) => {
            const entries = [...drawerRegistry.getEntries().entries()]
            const myIndex = entries.findIndex(([entryId]) => entryId === id)
            if (myIndex === -1) return

            const prev = context.get("nestedMetrics")
            const count = entries.length - 1 - myIndex

            let status: NestedDrawerMetrics["status"] = "idle"
            if (count > 0) status = "covered"
            else if (prev.status !== "idle" && !settled) status = "settling"

            if (status === "settling") {
              cancelSettle ??= dom.waitForHeightTransition(contentEl, () => sync(true))
            } else {
              cancelSettle?.()
              cancelSettle = undefined
            }

            // Unless idle, the content can be sized to match the drawer in front
            const keepHeight = status !== "idle" && prev.height > 0
            const height = keepHeight ? prev.height : contentEl.getBoundingClientRect().height

            // A drawer that just opened has no height until it's shown
            const frontmostEl = entries[entries.length - 1]?.[1]
            const frontmostHeight = frontmostEl?.getBoundingClientRect().height || prev.frontmostHeight

            context.set("nestedMetrics", {
              status,
              count,
              height,
              frontmostHeight,
              open: count > 0 && frontmostHeight > 0,
              swiping: drawerRegistry.hasSwipingAfter(id),
              swipeProgress: drawerRegistry.getSwipeProgressAfter(id),
            })
          }

          sync()

          const cleanups = [
            drawerRegistry.subscribe(() => sync()),
            resizeObserverBorderBox.observe(contentEl, () => drawerRegistry.notify()),
            addDomEvent(scope.getWin(), "resize", () => drawerRegistry.notify()),
          ]

          return () => {
            cancelSettle?.()
            cleanups.forEach((cleanup) => cleanup?.())
            drawerRegistry.unregister(id)
          }
        })
      },

      trackSwipeOpenPointerMove({ scope, send, refs, computed }) {
        return refs.get("swipeSession").bindSwipeOpenTracking({
          getDoc: () => scope.getDoc(),
          getContentEl: () => dom.getContentEl(scope),
          getSwipeAreaEl: () => dom.getSwipeAreaEl(scope),
          swipeDirection: computed("physicalSwipeDirection"),
          onMove(details) {
            send({ type: "POINTER_MOVE", ...details })
          },
          onEnd(details) {
            send({ type: "POINTER_UP", ...details })
          },
          onCancel() {
            send({ type: "POINTER_CANCEL" })
          },
        })
      },

      trackExitAnimation({ send, scope }) {
        const contentEl = dom.getContentEl(scope)
        if (!contentEl) return
        return addDomEvent(contentEl, "exitcomplete", () => {
          send({ type: "ANIMATION_END" })
        })
      },
    },
  },
})

function waitForContentEl(
  scope: Params<DrawerSchema>["scope"],
  setup: (contentEl: HTMLElement) => VoidFunction | undefined,
): VoidFunction {
  const contentEl = dom.getContentEl(scope)
  let cleanup = contentEl ? setup(contentEl) : undefined
  let abort: VoidFunction | undefined
  let disposed = false

  if (!cleanup) {
    const [promise, cancel] = waitForElement(() => dom.getContentEl(scope), {
      timeout: 1000,
      rootNode: scope.getDoc(),
    })
    abort = cancel
    promise
      .then((el) => {
        if (disposed) return
        cleanup = setup(el)
      })
      .catch(noop)
  }

  return () => {
    disposed = true
    abort?.()
    cleanup?.()
  }
}
