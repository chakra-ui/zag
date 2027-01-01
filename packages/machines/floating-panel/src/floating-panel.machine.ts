import { createGuards, createMachine, type Params } from "@zag-js/core"
import {
  addDomEvent,
  addGlobalEvent,
  AnimationFrame,
  getElementRect,
  isFocusOutside,
  isHTMLElement,
  raf,
} from "@zag-js/dom-query"
import { resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import { getOverflowAncestors } from "@zag-js/dom-query/scroll"
import { DRAG_DISTANCE, trackDrag } from "@zag-js/dom-query/drag"
import { isPointEqual, subtractPoints, isSizeEqual, type Point, type RectInit, type Size } from "@zag-js/utils/geometry"
import { centerIn, createBoxEdit, fitBox, moveBox, stepBox, type FitBoxOptions } from "@zag-js/utils/interaction"
import { clampValue } from "@zag-js/utils/number"
import { mergeWithDefault, pick } from "@zag-js/utils/object"
import { ensureProps } from "@zag-js/utils/guard"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import type { Required } from "@zag-js/types"
import * as dom from "./floating-panel.dom"
import { defaultTranslations } from "./floating-panel.translations"
import { panelStack } from "./floating-panel.store"
import type {
  FloatingPanelSchema,
  IntlTranslations,
  OpenChangeReason,
  RectChangeReason,
  Stage,
} from "./floating-panel.types"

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

  context({ prop, bindable, getRefs }) {
    return {
      size: bindable<Size>(() => ({
        defaultValue: prop("defaultSize") ?? FALLBACK_SIZE,
        value: prop("size"),
        isEqual: isSizeEqual,
        hash(v) {
          return `W:${v.width} H:${v.height}`
        },
        onChange(value) {
          prop("onSizeChange")?.({ size: value, reason: getRefs().get("rectReason") })
        },
      })),
      position: bindable<Point>(() => ({
        defaultValue: getStaticPosition(prop("defaultPosition")) ?? FALLBACK_POSITION,
        value: prop("position"),
        isEqual: isPointEqual,
        hash(v) {
          return `X:${v.x} Y:${v.y}`
        },
        onChange(value) {
          prop("onPositionChange")?.({ position: value, reason: getRefs().get("rectReason") })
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
      edit: null,
      rectReason: undefined,
    }
  },

  computed: {
    isMaximized: ({ context }) => context.get("stage") === "maximized",
    isMinimized: ({ context }) => context.get("stage") === "minimized",
    isStaged: ({ context }) => context.get("stage") !== "default",
    hasSpecifiedPosition: ({ prop }) => getStaticPosition(prop("defaultPosition")) != null || prop("position") != null,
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
          actions: ["setOffsetOrigin", "setOpenPosition", "setPositionStyle", "setSizeStyle", "setInitialFocus"],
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
              "setOpenPosition",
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
            actions: ["invokeOnClose"],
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
              actions: ["startMove"],
            },
            RESIZE_START: {
              guard: not("isMinimized"),
              target: "resizing",
              actions: ["startResize"],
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
              actions: ["invokeOnDragEnd", "announcePosition", "clearEdit"],
            },
            ESCAPE: {
              target: "idle",
              actions: ["restoreEditBox", "clearEdit"],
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
              actions: ["invokeOnResizeEnd", "announceSize", "clearEdit"],
            },
            ESCAPE: {
              target: "idle",
              actions: ["restoreEditBox", "clearEdit"],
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
            send({ type: "DRAG", position: { x, y }, placement: evt.placement, altKey, shiftKey, src: "drag" })
          },
          onEnd({ cancelled }) {
            send(cancelled ? { type: "ESCAPE", src: "escape-key" } : { type: "DRAG_END" })
          },
        })
      },

      trackBoundaryRect({ context, refs, scope, prop, computed }) {
        const win = scope.getWin()
        const readRect = () => dom.getBoundaryRect(scope, prop("getBoundaryEl")?.(), false)

        let prevRect = readRect()

        const syncPosition = (rect: RectInit) => {
          const dx = rect.x - prevRect.x
          const dy = rect.y - prevRect.y
          if (dx === 0 && dy === 0) return
          const position = context.get("position")
          setRect({ context, refs }, { position: { x: position.x + dx, y: position.y + dy } }, "boundary")
        }

        const syncSize = (rect: RectInit) => {
          if (rect.width === prevRect.width && rect.height === prevRect.height) return
          const panelRect = { ...context.get("position"), ...context.get("size") }
          const nextRect = computed("isMaximized") ? rect : fitBox(panelRect, getFitRules(prop, panelRect, rect))
          const size = pick(nextRect, ["width", "height"])
          setRect({ context, refs }, { size, position: pick(nextRect, ["x", "y"]) }, "boundary")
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
        const cleanups = [raf(syncOffsetOrigin, scope.getWin())]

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
      setPosition(params) {
        const { context, event, prop, scope } = params
        const boundaryEl = prop("getBoundaryEl")?.()
        const boundaryRect = dom.getBoundaryRect(scope, boundaryEl, prop("allowOverflow"))
        const box = { ...context.get("position"), ...context.get("size") }
        const moved = moveBox(box, subtractPoints(event.position, box), { boundary: boundaryRect })
        setRect(params, { position: pick(moved, ["x", "y"]) }, event.src)
      },

      setSize(params) {
        const { context, event, scope, prop } = params
        const boundaryEl = prop("getBoundaryEl")?.()
        const boundaryRect = dom.getBoundaryRect(scope, boundaryEl, false)

        const box = { ...context.get("position"), ...event.size }
        const next = fitBox(box, { boundary: boundaryRect, minSize: prop("minSize"), maxSize: prop("maxSize") })
        setRect(params, { size: pick(next, ["width", "height"]), position: pick(next, ["x", "y"]) }, event.src)
      },

      setOpenPosition({ context, computed, prop, scope }) {
        if (computed("hasSpecifiedPosition")) return

        // a persisted rect that was placed before keeps its place
        if (prop("persistRect") && !isPointEqual(context.get("position"), context.initial("position"))) return

        const triggerRect = dom.getTriggerEl(scope)
        const boundaryRect = dom.getBoundaryRect(scope, prop("getBoundaryEl")?.(), false)

        const size = context.get("size")
        const defaultPosition = prop("defaultPosition")
        const openPosition =
          typeof defaultPosition === "function"
            ? defaultPosition({
                triggerRect: triggerRect ? DOMRect.fromRect(getElementRect(triggerRect)) : null,
                boundaryRect: DOMRect.fromRect(boundaryRect),
                size,
              })
            : undefined

        context.set("position", openPosition ?? centerIn(size, boundaryRect))
      },

      startMove({ context, event, refs }) {
        const box = { ...context.get("position"), ...context.get("size") }
        refs.set("edit", createBoxEdit({ type: "move", box, point: event.position }))
      },

      startResize({ context, event, refs }) {
        const box = { ...context.get("position"), ...context.get("size") }
        refs.set("edit", createBoxEdit({ type: "resize", box, handle: event.placement, point: event.position }))
      },

      restoreEditBox(params) {
        const edit = params.refs.get("edit")
        if (!edit) return
        const size = pick(edit.box, ["width", "height"])
        setRect(params, { size, position: pick(edit.box, ["x", "y"]) }, params.event.src)
      },

      clearEdit({ refs }) {
        refs.set("edit", null)
      },

      setPositionFromDrag(params) {
        const { event, prop, scope, refs } = params
        const edit = refs.get("edit")
        if (!edit) return

        const boundaryRect = dom.getBoundaryRect(scope, prop("getBoundaryEl")?.(), prop("allowOverflow"))
        const result = edit.update(event.position, { boundary: boundaryRect, gridSize: prop("gridSize") })
        setRect(params, { position: pick(result, ["x", "y"]) }, event.src)
      },

      setOffsetOrigin({ scope, context, prop, refs }) {
        const apply = () => context.set("offsetOrigin", dom.getOffsetOrigin(scope, prop("strategy")))
        // on a strategy change the element still carries the old `position`, so offsetParent is unresolved
        const unresolved = prop("strategy") === "absolute" && !dom.getPositionerEl(scope)?.offsetParent
        const frame = refs.get("offsetOriginFrame")
        if (unresolved) frame.request(apply, scope.getWin())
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

      setSizeFromDrag(params) {
        const { event, scope, prop, refs } = params
        const edit = refs.get("edit")
        if (!edit) return

        const boundaryRect = dom.getBoundaryRect(scope, prop("getBoundaryEl")?.(), false)

        const lockAspect = !!prop("lockAspectRatio") || event.shiftKey
        const aspectRatio = lockAspect ? edit.box.width / edit.box.height : undefined

        const result = edit.update(event.position, {
          boundary: boundaryRect,
          minSize: prop("minSize"),
          maxSize: prop("maxSize"),
          aspectRatio,
          origin: event.altKey ? "center" : "extent",
          gridSize: prop("gridSize"),
        })

        setRect(params, { size: pick(result, ["width", "height"]), position: pick(result, ["x", "y"]) }, event.src)
      },

      setSizeStyle({ scope, context }) {
        queueMicrotask(() => {
          const el = dom.getPositionerEl(scope)
          const size = context.get("size")
          el?.style.setProperty("--width", `${size.width}px`)
          el?.style.setProperty("--height", `${size.height}px`)
        })
      },

      setMaximized(params) {
        const { context, event, prop, scope } = params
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

        setRect(params, { size: nextSize, position: nextPosition }, event.src)
      },

      setMinimized(params) {
        const { context, event, scope } = params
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
        setRect(params, { size: { ...currentSize, height: headerEl.offsetHeight } }, event.src)
      },

      setRestored(params) {
        const { context, event, prop, scope } = params
        const boundaryRect = dom.getBoundaryRect(scope, prop("getBoundaryEl")?.(), false)

        // remove stage
        context.set("stage", "default")

        const prevRect = {
          ...(context.get("prevPosition") ?? context.get("position")),
          ...(context.get("prevSize") ?? context.get("size")),
        }
        const restored = fitBox(prevRect, getFitRules(prop, prevRect, boundaryRect))

        setRect(params, { size: pick(restored, ["width", "height"]), position: pick(restored, ["x", "y"]) }, event.src)
        context.set("prevSize", null)
        context.set("prevPosition", null)
      },

      moveFromKeyboard(params) {
        const { context, event, prop, scope } = params
        const position = context.get("position")
        const boundaryRect = dom.getBoundaryRect(scope, prop("getBoundaryEl")?.(), false)

        const box = { ...position, ...context.get("size") }
        const result = stepBox(box, { type: "move", key: event.key, step: event.step }, { boundary: boundaryRect })
        const next = pick(result, ["x", "y"])
        // blocked at the edge: nothing to report
        if (isPointEqual(position, next)) return

        setRect(params, { position: next }, event.src)
        prop("onPositionChangeEnd")?.({ position: next, reason: "keyboard" })
        announce(params, (t) => t.moved({ position: next }))
      },

      resizeFromKeyboard(params) {
        const { context, event, prop, scope } = params
        const size = context.get("size")
        const boundaryRect = dom.getBoundaryRect(scope, prop("getBoundaryEl")?.(), false)

        const box = { ...context.get("position"), ...size }
        const step = { type: "resize" as const, key: event.key, step: event.step, handle: event.placement }
        const result = stepBox(box, step, {
          boundary: boundaryRect,
          minSize: prop("minSize"),
          maxSize: prop("maxSize"),
          aspectRatio: prop("lockAspectRatio") ? size.width / size.height : undefined,
        })
        const next = pick(result, ["width", "height"])
        if (isSizeEqual(size, next)) return

        setRect(params, { size: next, position: pick(result, ["x", "y"]) }, event.src)
        prop("onSizeChangeEnd")?.({ size: next, reason: "keyboard" })
        announce(params, (t) => t.resized({ size: next }))
      },

      announcePosition(params) {
        const { context, refs } = params
        const position = context.get("position")
        const start = refs.get("edit")?.box
        if (start && isPointEqual(start, position)) return
        announce(params, (t) => t.moved({ position }))
      },

      announceSize(params) {
        const { context, refs } = params
        const size = context.get("size")
        const start = refs.get("edit")?.box
        if (start && isSizeEqual(start, size)) return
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
        prop("onPositionChangeEnd")?.({ position: context.get("position"), reason: "drag" })
      },
      invokeOnResizeEnd({ context, prop }) {
        prop("onSizeChangeEnd")?.({ size: context.get("size"), reason: "drag" })
      },

      setFinalFocus({ scope, prop, refs }) {
        const finalFocusEl = prop("finalFocusEl")
        if (finalFocusEl === false) return
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getContentEl(scope), dom.getTriggerEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const element = finalFocusEl?.() ?? dom.getTriggerEl(scope)
          element?.focus({ preventScroll: true })
        }, scope.getWin())
      },

      setInitialFocus({ scope, prop, refs }) {
        refs.get("focusFrame").request(() => {
          const initialFocusEl = prop("initialFocusEl")
          const initialEl = typeof initialFocusEl === "function" ? initialFocusEl() : initialFocusEl
          if (initialEl === false) return
          const element = initialEl ?? dom.getContentEl(scope)
          element?.focus({ preventScroll: true })
        }, scope.getWin())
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
  return event.src as OpenChangeReason | undefined
}

function getFitRules(prop: Params<FloatingPanelSchema>["prop"], rect: RectInit, boundary: RectInit): FitBoxOptions {
  return {
    boundary,
    minSize: prop("minSize"),
    maxSize: prop("maxSize"),
    aspectRatio: prop("lockAspectRatio") ? rect.width / rect.height : undefined,
  }
}

function getStaticPosition(defaultPosition: FloatingPanelSchema["props"]["defaultPosition"]) {
  return typeof defaultPosition === "function" ? undefined : defaultPosition
}

// the size and position bindables read `rectReason` while these sets run
function setRect(
  { context, refs }: Pick<Params<FloatingPanelSchema>, "context" | "refs">,
  rect: { size?: Size; position?: Point },
  reason: string | undefined,
) {
  refs.set("rectReason", reason as RectChangeReason | undefined)
  if (rect.size) context.set("size", rect.size)
  if (rect.position) context.set("position", rect.position)
  refs.set("rectReason", undefined)
}

function announce(
  params: Params<FloatingPanelSchema>,
  getMessage: (translations: Required<IntlTranslations>) => string,
) {
  const translations = mergeWithDefault(defaultTranslations, params.prop("translations"))
  const message = getMessage(translations)
  if (message) params.refs.get("liveRegion")?.announce(message)
}
