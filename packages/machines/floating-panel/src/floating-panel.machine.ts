import { createGuards, createMachine, type Params } from "@zag-js/core"
import { addDomEvent, addGlobalEvent, AnimationFrame, getElementRect, isHTMLElement, raf } from "@zag-js/dom-query"
import { resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import { getOverflowAncestors } from "@zag-js/dom-query/scroll"
import { DRAG_DISTANCE, trackDrag } from "@zag-js/dom-query/drag"
import {
  clampPoint,
  clampSize,
  constrainRect,
  isPointEqual,
  isSizeEqual,
  subtractPoints,
  type Point,
  type RectInit,
  type Size,
} from "@zag-js/utils/geometry"
import { centerIn, moveBox, resizeBox } from "@zag-js/utils/interaction"
import { clampValue } from "@zag-js/utils/number"
import { mergeWithDefault, pick } from "@zag-js/utils/object"
import { ensureProps } from "@zag-js/utils/guard"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import type { Required } from "@zag-js/types"
import * as dom from "./floating-panel.dom"
import { defaultTranslations } from "./floating-panel.translations"
import { panelStack } from "./floating-panel.store"
import type { FloatingPanelSchema, IntlTranslations, OpenChangeReason, Stage } from "./floating-panel.types"

const { not, and } = createGuards<FloatingPanelSchema>()

const FALLBACK_SIZE = Object.freeze({ width: 320, height: 240 })
const FALLBACK_POSITION = Object.freeze({ x: 300, y: 100 })

export const machine = createMachine<FloatingPanelSchema>({
  props({ props }) {
    ensureProps(props, ["id"], "floating-panel")
    return {
      strategy: "fixed",
      gridSize: 1,
      allowOverflow: true,
      resizable: true,
      draggable: true,
      ...props,
    }
  },

  initialState({ prop }) {
    const open = prop("open") ?? prop("defaultOpen")
    return open ? "open" : "closed"
  },

  context({ prop, bindable }) {
    return {
      size: bindable<Size>(() => ({
        defaultValue: prop("defaultSize") ?? FALLBACK_SIZE,
        value: prop("size"),
        isEqual: isSizeEqual,
        hash(v) {
          return `W:${v.width} H:${v.height}`
        },
        onChange(value) {
          prop("onSizeChange")?.({ size: value })
        },
      })),
      position: bindable<Point>(() => ({
        defaultValue: prop("defaultPosition") ?? FALLBACK_POSITION,
        value: prop("position"),
        isEqual: isPointEqual,
        hash(v) {
          return `X:${v.x} Y:${v.y}`
        },
        onChange(value) {
          prop("onPositionChange")?.({ position: value })
        },
      })),
      stage: bindable<Stage>(() => ({
        defaultValue: "default",
        onChange(value) {
          prop("onStageChange")?.({ stage: value })
        },
      })),
      offsetOrigin: bindable<Point>(() => ({
        defaultValue: { x: 0, y: 0 },
        isEqual: isPointEqual,
      })),
      lastEventPosition: bindable<Point | null>(() => ({
        defaultValue: null,
      })),
      prevPosition: bindable<Point | null>(() => ({
        defaultValue: null,
      })),
      prevSize: bindable<Size | null>(() => ({
        defaultValue: null,
      })),
      isTopmost: bindable<boolean | undefined>(() => ({
        defaultValue: undefined,
      })),
      stackIndex: bindable<number>(() => ({
        defaultValue: -1,
      })),
    }
  },

  refs() {
    return {
      offsetOriginFrame: AnimationFrame.create(),
      focusFrame: AnimationFrame.create(),
      liveRegion: null,
    }
  },

  computed: {
    isMaximized: ({ context }) => context.get("stage") === "maximized",
    isMinimized: ({ context }) => context.get("stage") === "minimized",
    isStaged: ({ context }) => context.get("stage") !== "default",
    hasSpecifiedPosition: ({ prop }) => prop("defaultPosition") != null || prop("position") != null,
    canResize: ({ context, prop }) => prop("resizable") && !prop("disabled") && context.get("stage") === "default",
    canDrag: ({ prop, computed }) => prop("draggable") && !prop("disabled") && !computed("isMaximized"),
  },

  watch({ track, context, action, prop }) {
    track([() => context.hash("position"), () => context.hash("offsetOrigin")], () => {
      action(["setPositionStyle"])
    })

    track([() => context.hash("size")], () => {
      action(["setSizeStyle"])
    })

    track([() => prop("strategy")], () => {
      action(["setOffsetOrigin"])
    })

    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
  },

  effects: ["trackPanelStack"],

  exit: ["cancelFrames"],

  on: {
    CONTENT_FOCUS: {
      actions: ["bringToFrontOfPanelStack"],
    },
    SET_POSITION: {
      actions: ["setPosition"],
    },
    SET_SIZE: {
      actions: ["setSize"],
    },
  },

  states: {
    closed: {
      tags: ["closed"],
      on: {
        "CONTROLLED.OPEN": {
          target: "open",
          actions: ["setOffsetOrigin", "setAnchorPosition", "setPositionStyle", "setSizeStyle", "setInitialFocus"],
        },
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: [
              "invokeOnOpen",
              "setOffsetOrigin",
              "setAnchorPosition",
              "setPositionStyle",
              "setSizeStyle",
              "setInitialFocus",
            ],
          },
        ],
      },
    },

    open: {
      tags: ["open"],
      entry: ["bringToFrontOfPanelStack"],
      exit: ["removeFromPanelStack"],
      effects: ["trackLiveRegion"],
      initial: "idle",
      on: {
        "CONTROLLED.CLOSE": {
          target: "closed",
          actions: ["resetRect", "setFinalFocus"],
        },
        CLOSE: [
          {
            guard: "isOpenControlled",
            target: "closed",
            actions: ["invokeOnClose", "setFinalFocus"],
          },
          {
            target: "closed",
            actions: ["invokeOnClose", "resetRect", "setFinalFocus"],
          },
        ],
      },
      states: {
        idle: {
          effects: ["trackBoundaryRect"],
          on: {
            DRAG_START: {
              guard: not("isMaximized"),
              target: "dragging",
              actions: ["setPrevPosition"],
            },
            RESIZE_START: {
              guard: not("isMinimized"),
              target: "resizing",
              actions: ["setPrevSize"],
            },
            ESCAPE: [
              {
                guard: and("isOpenControlled", "closeOnEsc"),
                actions: ["invokeOnClose"],
              },
              {
                guard: "closeOnEsc",
                target: "closed",
                actions: ["invokeOnClose", "resetRect", "setFinalFocus"],
              },
            ],
            MINIMIZE: {
              actions: ["setMinimized"],
            },
            MAXIMIZE: {
              actions: ["setMaximized"],
            },
            RESTORE: {
              actions: ["setRestored"],
            },
            MOVE: {
              actions: ["moveFromKeyboard"],
            },
            RESIZE: {
              actions: ["resizeFromKeyboard"],
            },
          },
        },
        dragging: {
          effects: ["trackDrag"],
          on: {
            DRAG: {
              actions: ["setPositionFromDrag"],
            },
            DRAG_END: {
              target: "idle",
              actions: ["invokeOnDragEnd", "announcePosition", "clearPrevPosition"],
            },
            ESCAPE: {
              target: "idle",
              actions: ["restorePosition", "clearPrevPosition"],
            },
          },
        },
        resizing: {
          effects: ["trackDrag"],
          on: {
            DRAG: {
              actions: ["setSizeFromDrag"],
            },
            DRAG_END: {
              target: "idle",
              actions: ["invokeOnResizeEnd", "announceSize", "clearPrevSize"],
            },
            ESCAPE: {
              target: "idle",
              actions: ["restoreSize", "clearPrevSize"],
            },
          },
        },
      },
    },
  },

  implementations: {
    guards: {
      closeOnEsc: ({ prop }) => !!prop("closeOnEscape"),
      isMaximized: ({ context }) => context.get("stage") === "maximized",
      isMinimized: ({ context }) => context.get("stage") === "minimized",
      isOpenControlled: ({ prop }) => prop("open") != undefined,
    },

    effects: {
      trackLiveRegion({ refs, scope }) {
        const liveRegion = createLiveRegion({
          level: "polite",
          document: scope.getDoc(),
          root: () => dom.getContentEl(scope),
        })
        refs.set("liveRegion", liveRegion)
        return () => {
          liveRegion.destroy()
          refs.set("liveRegion", null)
        }
      },

      trackDrag({ scope, send, event: evt, prop, state }) {
        const doc = scope.getDoc()
        const boundaryEl = prop("getBoundaryEl")?.()
        const boundaryRect = dom.getBoundaryRect(scope, boundaryEl, false)
        return trackDrag(doc, {
          startPoint: evt.position,
          pointerId: evt.pointerId,
          threshold: state.matches("open.dragging") ? DRAG_DISTANCE : 0,
          // capture after the threshold so a click keeps its target
          capture: state.matches("open.dragging") ? dom.getDragTriggerEl(scope) : null,
          onMove({ point, event }) {
            const { altKey, shiftKey } = event
            let x = clampValue(point.x, boundaryRect.x, boundaryRect.x + boundaryRect.width)
            let y = clampValue(point.y, boundaryRect.y, boundaryRect.y + boundaryRect.height)
            send({ type: "DRAG", position: { x, y }, placement: evt.placement, altKey, shiftKey })
          },
          onEnd({ cancelled }) {
            send({ type: cancelled ? "ESCAPE" : "DRAG_END" })
          },
        })
      },

      trackBoundaryRect({ context, scope, prop, computed }) {
        const win = scope.getWin()
        const readRect = () => dom.getBoundaryRect(scope, prop("getBoundaryEl")?.(), false)

        let prevRect = readRect()

        const syncPosition = (rect: RectInit) => {
          const dx = rect.x - prevRect.x
          const dy = rect.y - prevRect.y
          if (dx === 0 && dy === 0) return
          const position = context.get("position")
          context.set("position", { x: position.x + dx, y: position.y + dy })
        }

        const syncSize = (rect: RectInit) => {
          if (rect.width === prevRect.width && rect.height === prevRect.height) return
          const panelRect = { ...context.get("position"), ...context.get("size") }
          const nextRect = computed("isMaximized") ? rect : constrainRect(panelRect, rect)
          context.set("size", pick(nextRect, ["width", "height"]))
          context.set("position", pick(nextRect, ["x", "y"]))
        }

        const syncOffsetOrigin = () => {
          context.set("offsetOrigin", dom.getOffsetOrigin(scope, prop("strategy")))
        }

        const sync = () => {
          const rect = readRect()
          syncOffsetOrigin()
          syncPosition(rect)
          syncSize(rect)
          prevRect = rect
        }

        const boundaryEl = prop("getBoundaryEl")?.()
        const cleanups = [raf(syncOffsetOrigin)]

        if (isHTMLElement(boundaryEl)) {
          cleanups.push(resizeObserverBorderBox.observe(boundaryEl, sync))
          // scoped to the boundary's scroll ancestors, so scrolling elsewhere costs nothing
          for (const ancestor of getOverflowAncestors(boundaryEl)) {
            cleanups.push(addDomEvent(ancestor, "scroll", sync))
          }
        } else {
          cleanups.push(addGlobalEvent(win, "resize", sync))
        }

        return () => cleanups.forEach((fn) => fn?.())
      },

      trackPanelStack({ context, scope }) {
        const unsub = panelStack.subscribe(() => {
          context.set("isTopmost", panelStack.isTopmost(scope.id!))
          context.set("stackIndex", panelStack.indexOf(scope.id!))
        })

        return () => {
          panelStack.remove(scope.id!)
          unsub()
        }
      },
    },

    actions: {
      setPosition({ context, event, prop, scope }) {
        const boundaryEl = prop("getBoundaryEl")?.()
        const boundaryRect = dom.getBoundaryRect(scope, boundaryEl, prop("allowOverflow"))
        const position = clampPoint(event.position, context.get("size"), boundaryRect)
        context.set("position", position)
      },

      setSize({ context, event, scope, prop }) {
        const boundaryEl = prop("getBoundaryEl")?.()
        const boundaryRect = dom.getBoundaryRect(scope, boundaryEl, false)

        let nextSize = event.size
        nextSize = clampSize(nextSize, prop("minSize"), prop("maxSize"))
        nextSize = clampSize(nextSize, prop("minSize"), boundaryRect)

        const nextPosition = clampPoint(context.get("position"), nextSize, boundaryRect)

        context.set("size", nextSize)
        context.set("position", nextPosition)
      },

      setAnchorPosition({ context, computed, prop, scope }) {
        // If no anchor position specified, center in boundary
        if (computed("hasSpecifiedPosition")) return

        // if we persisted the rect, we don't need to set the anchor position
        const hasPrevRect = context.get("prevPosition") || context.get("prevSize")
        if (prop("persistRect") && hasPrevRect) return

        const triggerRect = dom.getTriggerEl(scope)
        const boundaryRect = dom.getBoundaryRect(scope, prop("getBoundaryEl")?.(), false)

        let anchorPosition = prop("getAnchorPosition")?.({
          triggerRect: triggerRect ? DOMRect.fromRect(getElementRect(triggerRect)) : null,
          boundaryRect: DOMRect.fromRect(boundaryRect),
        })

        // If no anchor position specified, center in boundary
        if (!anchorPosition) {
          anchorPosition = centerIn(context.get("size"), boundaryRect)
        }

        if (!anchorPosition) return
        context.set("position", anchorPosition)
      },

      setPrevPosition({ context, event }) {
        context.set("prevPosition", { ...context.get("position") })
        context.set("lastEventPosition", event.position)
      },

      clearPrevPosition({ context, prop }) {
        if (!prop("persistRect")) context.set("prevPosition", null)
        context.set("lastEventPosition", null)
      },

      restorePosition({ context }) {
        const prevPosition = context.get("prevPosition")
        if (prevPosition) context.set("position", prevPosition)
      },

      setPositionFromDrag({ context, event, prop, scope }) {
        const prevPosition = context.get("prevPosition")
        if (!prevPosition) return

        const delta = subtractPoints(event.position, context.get("lastEventPosition"))
        const boundaryEl = prop("getBoundaryEl")?.()
        const boundaryRect = dom.getBoundaryRect(scope, boundaryEl, prop("allowOverflow"))
        const size = context.get("size")

        const result = moveBox({ ...prevPosition, ...size }, delta, {
          boundary: boundaryRect,
          gridSize: prop("gridSize"),
        })

        context.set("position", pick(result, ["x", "y"]))
      },

      setOffsetOrigin({ scope, context, prop, refs }) {
        const apply = () => context.set("offsetOrigin", dom.getOffsetOrigin(scope, prop("strategy")))
        // on a strategy change the element still carries the old `position`, so offsetParent is unresolved
        const unresolved = prop("strategy") === "absolute" && !dom.getPositionerEl(scope)?.offsetParent
        const frame = refs.get("offsetOriginFrame")
        if (unresolved) frame.request(apply)
        else {
          frame.cancel()
          apply()
        }
      },

      setPositionStyle({ scope, context }) {
        const el = dom.getPositionerEl(scope)
        const position = context.get("position")
        const origin = context.get("offsetOrigin")
        el?.style.setProperty("--x", `${position.x - origin.x}px`)
        el?.style.setProperty("--y", `${position.y - origin.y}px`)
      },

      resetRect({ context, prop }) {
        context.set("stage", "default")
        if (!prop("persistRect")) {
          context.set("position", context.initial("position"))
          context.set("size", context.initial("size"))
        }
      },

      setPrevSize({ context, event }) {
        context.set("prevSize", { ...context.get("size") })
        context.set("prevPosition", { ...context.get("position") })
        context.set("lastEventPosition", event.position)
      },

      clearPrevSize({ context }) {
        context.set("prevSize", null)
        context.set("prevPosition", null)
        context.set("lastEventPosition", null)
      },

      restoreSize({ context }) {
        const prevSize = context.get("prevSize")
        if (prevSize) context.set("size", prevSize)
        const prevPosition = context.get("prevPosition")
        if (prevPosition) context.set("position", prevPosition)
      },

      setSizeFromDrag({ context, event, scope, prop }) {
        const prevSize = context.get("prevSize")
        const prevPosition = context.get("prevPosition")
        const lastEventPosition = context.get("lastEventPosition")

        if (!prevSize || !prevPosition || !lastEventPosition) return

        const delta = subtractPoints(event.position, lastEventPosition)
        const boundaryEl = prop("getBoundaryEl")?.()
        const boundaryRect = dom.getBoundaryRect(scope, boundaryEl, false)

        const lockAspect = !!prop("lockAspectRatio") || event.shiftKey
        const aspectRatio = lockAspect ? prevSize.width / prevSize.height : undefined

        const result = resizeBox({ ...prevPosition, ...prevSize }, delta, event.placement, {
          boundary: boundaryRect,
          minSize: prop("minSize"),
          maxSize: prop("maxSize"),
          aspectRatio,
          origin: event.altKey ? "center" : "extent",
          gridSize: prop("gridSize"),
        })

        context.set("size", pick(result, ["width", "height"]))
        context.set("position", pick(result, ["x", "y"]))
      },

      setSizeStyle({ scope, context }) {
        queueMicrotask(() => {
          const el = dom.getPositionerEl(scope)
          const size = context.get("size")
          el?.style.setProperty("--width", `${size.width}px`)
          el?.style.setProperty("--height", `${size.height}px`)
        })
      },

      setMaximized({ context, prop, scope }) {
        if (context.get("stage") === "maximized") return

        const wasDefault = context.get("stage") === "default"
        const currentSize = context.get("size")
        const currentPosition = context.get("position")

        const boundaryEl = prop("getBoundaryEl")?.()
        const boundaryRect = dom.getBoundaryRect(scope, boundaryEl, false)
        const nextPosition = pick(boundaryRect, ["x", "y"])
        const nextSize = pick(boundaryRect, ["height", "width"])

        // set max stage
        context.set("stage", "maximized")

        // save previous only when entering staged mode from default
        if (wasDefault) {
          context.set("prevSize", currentSize)
          context.set("prevPosition", currentPosition)
        }

        // update size and position
        context.set("position", nextPosition)
        context.set("size", nextSize)
      },

      setMinimized({ context, scope }) {
        if (context.get("stage") === "minimized") return

        const wasDefault = context.get("stage") === "default"
        const currentSize = context.get("size")
        const currentPosition = context.get("position")

        // set min stage
        context.set("stage", "minimized")

        // save previous only when entering staged mode from default
        if (wasDefault) {
          context.set("prevSize", currentSize)
          context.set("prevPosition", currentPosition)
        }

        // update size
        const headerEl = dom.getHeaderEl(scope)
        if (!headerEl) return
        const size = {
          ...currentSize,
          height: headerEl?.offsetHeight,
        }
        context.set("size", size)
      },

      setRestored({ context, prop, scope }) {
        const boundaryRect = dom.getBoundaryRect(scope, prop("getBoundaryEl")?.(), false)

        // remove stage
        context.set("stage", "default")

        let restoredSize = context.get("size")
        const prevSize = context.get("prevSize")
        if (prevSize) {
          restoredSize = clampSize(prevSize, prop("minSize"), prop("maxSize"))
          restoredSize = clampSize(restoredSize, prop("minSize"), boundaryRect)
        }

        let restoredPosition = context.get("position")
        const prevPosition = context.get("prevPosition")
        if (prevPosition) {
          restoredPosition = clampPoint(prevPosition, restoredSize, boundaryRect)
        }

        context.set("size", restoredSize)
        context.set("position", restoredPosition)
        context.set("prevSize", null)
        context.set("prevPosition", null)
      },

      moveFromKeyboard(params) {
        const { context, event, prop, scope } = params
        const position = context.get("position")
        const boundaryRect = dom.getBoundaryRect(scope, prop("getBoundaryEl")?.(), false)

        const result = moveBox({ ...position, ...context.get("size") }, event.delta, { boundary: boundaryRect })
        const next = pick(result, ["x", "y"])
        // blocked at the edge: nothing to report
        if (isPointEqual(position, next)) return

        context.set("position", next)
        prop("onPositionChangeEnd")?.({ position: next })
        announce(params, (t) => t.moved({ position: next }))
      },

      resizeFromKeyboard(params) {
        const { context, event, prop, scope } = params
        const size = context.get("size")
        const boundaryRect = dom.getBoundaryRect(scope, prop("getBoundaryEl")?.(), false)

        const result = resizeBox({ ...context.get("position"), ...size }, event.delta, event.placement, {
          boundary: boundaryRect,
          minSize: prop("minSize"),
          maxSize: prop("maxSize"),
          aspectRatio: prop("lockAspectRatio") ? size.width / size.height : undefined,
        })
        const next = pick(result, ["width", "height"])
        if (isSizeEqual(size, next)) return

        context.set("size", next)
        context.set("position", pick(result, ["x", "y"]))
        prop("onSizeChangeEnd")?.({ size: next })
        announce(params, (t) => t.resized({ size: next }))
      },

      announcePosition(params) {
        const { context } = params
        const position = context.get("position")
        const prevPosition = context.get("prevPosition")
        if (prevPosition && isPointEqual(prevPosition, position)) return
        announce(params, (t) => t.moved({ position }))
      },

      announceSize(params) {
        const { context } = params
        const size = context.get("size")
        const prevSize = context.get("prevSize")
        if (prevSize && isSizeEqual(prevSize, size)) return
        announce(params, (t) => t.resized({ size }))
      },

      bringToFrontOfPanelStack({ prop }) {
        panelStack.bringToFront(prop("id"))
      },
      removeFromPanelStack({ prop }) {
        panelStack.remove(prop("id"))
      },
      invokeOnOpen({ prop, event }) {
        prop("onOpenChange")?.({ open: true, reason: getOpenChangeReason(event) })
      },
      invokeOnClose({ prop, event }) {
        prop("onOpenChange")?.({ open: false, reason: getOpenChangeReason(event) })
      },
      invokeOnDragEnd({ context, prop }) {
        prop("onPositionChangeEnd")?.({ position: context.get("position") })
      },
      invokeOnResizeEnd({ context, prop }) {
        prop("onSizeChangeEnd")?.({ size: context.get("size") })
      },

      setFinalFocus({ scope, prop, refs }) {
        const finalFocusEl = prop("finalFocusEl")
        if (finalFocusEl === false) return
        refs.get("focusFrame").request(() => {
          const element = finalFocusEl?.() ?? dom.getTriggerEl(scope)
          element?.focus({ preventScroll: true })
        })
      },

      setInitialFocus({ scope, prop, refs }) {
        refs.get("focusFrame").request(() => {
          const initialFocusEl = prop("initialFocusEl")
          const initialEl = typeof initialFocusEl === "function" ? initialFocusEl() : initialFocusEl
          if (initialEl === false) return
          const element = initialEl ?? dom.getContentEl(scope)
          element?.focus({ preventScroll: true })
        })
      },

      cancelFrames({ refs }) {
        refs.get("offsetOriginFrame").cancel()
        refs.get("focusFrame").cancel()
      },

      toggleVisibility({ send, prop, event }) {
        send({ type: prop("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE", previousEvent: event })
      },
    },
  },
})

function getOpenChangeReason(event: FloatingPanelSchema["event"]): OpenChangeReason | undefined {
  if (event.type === "ESCAPE") return "escape-key"
  return event.src as OpenChangeReason | undefined
}

function announce(
  params: Params<FloatingPanelSchema>,
  getMessage: (translations: Required<IntlTranslations>) => string,
) {
  const translations = mergeWithDefault(defaultTranslations, params.prop("translations"))
  const message = getMessage(translations)
  if (message) params.refs.get("liveRegion")?.announce(message)
}
