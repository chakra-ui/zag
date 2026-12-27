import { createMachine, type Params } from "@zag-js/core"
import { Timeout } from "@zag-js/dom-query"
import { createSharedMutationObserver, resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import { trackDrag } from "@zag-js/dom-query/drag"
import { next, prev } from "@zag-js/utils/array"
import { isEqual } from "@zag-js/utils/object"
import { ensure, ensureProps } from "@zag-js/utils/guard"
import * as dom from "./splitter.dom"
import type {
  CursorState,
  DragState,
  KeyboardState,
  ResizeReason,
  ResizeTriggerId,
  SplitterSchema,
} from "./splitter.types"
import { getAriaValue } from "./utils/aria"
import { fuzzyNumbersEqual, fuzzySizeEqual } from "./utils/fuzzy"
import {
  findPanelDataIndex,
  getPanelById,
  getPanelLayout,
  panelDataHelper,
  serializePanels,
  sortPanels,
  splitResizeTriggerId,
} from "./utils/panel"
import { preserveFixedPanelSizes } from "./utils/preserve-fixed-panel-sizes"
import { resizeByDelta } from "./utils/resize-by-delta"
import { getGroupSize, normalizePanels, parsePanelSize, resolvePanelSizes } from "./utils/size"
import { validateSizes } from "./utils/validate-sizes"

const panelObserver = /* @__PURE__ */ createSharedMutationObserver({
  childList: true,
  subtree: true,
  attributeFilter: ["data-disabled"],
})

export const machine = createMachine<SplitterSchema>({
  props({ props }) {
    ensureProps(props, ["panels"])
    return {
      orientation: "horizontal",
      defaultSize: [],
      dir: "ltr",
      ...props,
      panels: sortPanels(props.panels),
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable, getContext, getRefs }) {
    return {
      panels: bindable(() => ({
        defaultValue: normalizePanels(prop("panels"), null, prop("orientation")),
      })),
      size: bindable<number[]>(() => ({
        defaultValue: [],
        isEqual(a, b) {
          return b != null && fuzzySizeEqual(a, b)
        },
        onChange(value) {
          const ctx = getContext()
          const refs = getRefs()

          if (refs.get("suppressOnResize")) return

          const sizesBeforeCollapse = refs.get("panelSizeBeforeCollapse")
          const expandToSizes = Object.fromEntries(sizesBeforeCollapse.entries())
          const resizeTriggerId = ctx.get("dragState")?.resizeTriggerId ?? null
          const layout = getPanelLayout(prop("panels"))

          prop("onResize")?.({
            size: value,
            layout,
            resizeTriggerId,
            expandToSizes,
            reason: refs.get("resizeReason"),
          })
        },
      })),
      dragState: bindable<DragState | null>(() => ({
        defaultValue: null,
      })),
      keyboardState: bindable<KeyboardState | null>(() => ({
        defaultValue: null,
      })),
    }
  },

  watch({ track, action, prop }) {
    track(
      [
        () => serializePanels(prop("panels")),
        () => JSON.stringify(prop("size") ?? []),
        () => JSON.stringify(prop("defaultSize") ?? []),
      ],
      () => {
        action(["syncSize"])
      },
    )
  },

  refs() {
    return {
      panelSizeBeforeCollapse: new Map(),
      prevDelta: 0,
      panelIdToLastNotifiedSizeMap: new Map(),
      initialSize: null,
      prevInitialLayout: null,
      prevPanelIds: null,
      prevSizeProps: null,
      requestedLayout: null,
      layoutCache: new Map(),
      suppressOnResize: false,
      resizeReason: undefined,
    }
  },

  computed: {
    horizontal({ prop }) {
      return prop("orientation") === "horizontal"
    },
  },

  on: {
    "SIZE.SET": {
      actions: ["setSize"],
    },
    "SIZE.RESET": {
      actions: ["resetSize"],
    },
    "PANEL.COLLAPSE": {
      actions: ["collapsePanel"],
    },
    "PANEL.EXPAND": {
      actions: ["expandPanel"],
    },
    "PANEL.RESIZE": {
      actions: ["resizePanel"],
    },
    "PANEL.RESET": {
      actions: ["resetPanelBeforeTrigger"],
    },
    "ROOT.RESIZE": {
      actions: ["syncSize"],
    },
  },

  entry: ["syncSize"],
  exit: ["clearGlobalCursor"],

  effects: ["trackResizeHandles", "trackRootResize"],

  states: {
    idle: {
      entry: ["clearDraggingState", "clearKeyboardState"],
      on: {
        POINTER_OVER: {
          target: "hover:temp",
          actions: ["setKeyboardState"],
        },
        FOCUS: {
          target: "focused",
          actions: ["setKeyboardState"],
        },
        POINTER_DOWN: {
          target: "dragging",
          actions: ["setDraggingState"],
        },
      },
    },

    "hover:temp": {
      effects: ["waitForHoverDelay"],
      on: {
        HOVER_DELAY: {
          target: "hover",
        },
        FOCUS: {
          target: "focused",
          actions: ["setKeyboardState"],
        },
        POINTER_DOWN: {
          target: "dragging",
          actions: ["setDraggingState"],
        },
        POINTER_LEAVE: {
          target: "idle",
        },
      },
    },

    hover: {
      tags: ["focus"],
      on: {
        FOCUS: {
          target: "focused",
          actions: ["setKeyboardState"],
        },
        POINTER_DOWN: {
          target: "dragging",
          actions: ["setDraggingState"],
        },
        POINTER_LEAVE: {
          target: "idle",
        },
      },
    },

    focused: {
      tags: ["focus"],
      on: {
        BLUR: {
          target: "idle",
        },
        ENTER: {
          actions: ["collapseOrExpandPanel"],
        },
        POINTER_DOWN: {
          target: "dragging",
          actions: ["setDraggingState"],
        },
        KEYBOARD_MOVE: {
          actions: ["invokeOnResizeStart", "setKeyboardValue", "invokeOnResizeEnd"],
        },
        "FOCUS.CYCLE": {
          actions: ["focusNextResizeTrigger"],
        },
      },
    },

    dragging: {
      tags: ["focus"],
      effects: ["trackDrag"],
      entry: ["invokeOnResizeStart"],
      on: {
        POINTER_MOVE: {
          actions: ["setPointerValue", "setGlobalCursor"],
        },
        POINTER_UP: [
          {
            guard: "isResizeTriggerFocused",
            target: "focused",
            actions: ["invokeOnResizeEnd", "setKeyboardState", "clearDraggingState", "clearGlobalCursor"],
          },
          {
            target: "idle",
            actions: ["invokeOnResizeEnd", "clearGlobalCursor"],
          },
        ],
      },
    },
  },

  implementations: {
    guards: {
      isResizeTriggerFocused({ context, scope }) {
        const dragState = context.get("dragState")
        return scope.isActiveElement(dom.getResizeTriggerEl(scope, dragState?.resizeTriggerId))
      },
    },

    effects: {
      trackResizeHandles: ({ prop, scope, send }) => {
        const registry = prop("registry")
        if (!registry) return

        let cleanups: VoidFunction[] = []

        const exec = () => {
          cleanups.forEach((fn) => fn())
          cleanups = dom
            .getResizeTriggerEls(scope)
            .map((resizeTriggerEl) => {
              const id = resizeTriggerEl.dataset.id
              if (!id || resizeTriggerEl.hasAttribute("data-disabled")) return
              return registry!.register({
                id: dom.getResizeTriggerId(scope, id),
                element: resizeTriggerEl as HTMLElement,
                orientation: prop("orientation"),
                onActivate(point) {
                  send({ type: "POINTER_DOWN", id, point })
                },
                onDeactivate() {
                  send({ type: "POINTER_UP", src: "drag" })
                },
              })
            })
            .filter(Boolean) as VoidFunction[]
        }

        exec()

        // Re-register when panels change (DOM updates)
        const rootEl = dom.getRootEl(scope)
        const observeCleanup = rootEl ? panelObserver.observe(rootEl, exec) : undefined

        return () => {
          cleanups.forEach((fn) => fn())
          observeCleanup?.()
        }
      },
      trackRootResize: ({ scope, send }) => {
        const rootEl = dom.getRootEl(scope)
        if (!rootEl) return

        return resizeObserverBorderBox.observe(rootEl, () => {
          send({ type: "ROOT.RESIZE" })
        })
      },
      waitForHoverDelay: ({ send }) => {
        const timeout = Timeout.create()
        timeout.start(250, () => send({ type: "HOVER_DELAY" }))
        return timeout.cancel
      },
      trackDrag: ({ scope, send, event }) => {
        const doc = scope.getDoc()
        return trackDrag(doc, {
          startPoint: event.point,
          pointerId: event.pointerId,
          onMove({ point }) {
            send({ type: "POINTER_MOVE", src: "drag", point })
          },
          onEnd() {
            send({ type: "POINTER_UP", src: "drag" })
          },
        })
      },
    },

    actions: {
      setSize(params) {
        const { context, event, prop, scope } = params

        const unsafeSize = event.size
        const prevSize = context.get("size")
        const panels = context.get("panels")

        const safeSize = validateSizes({
          size: resolvePanelSizes({
            sizes: unsafeSize,
            panels: prop("panels"),
            rootEl: dom.getRootEl(scope),
            orientation: prop("orientation"),
          }),
          panels,
        })

        if (!isEqual(prevSize, safeSize)) {
          setSize(params, safeSize)
        }
      },

      resetSize(params) {
        const { refs, context, prop, scope } = params
        const initialSize = refs.get("initialSize")

        const nextSize =
          initialSize ??
          validateSizes({
            size: resolvePanelSizes({
              sizes: prop("size") ?? prop("defaultSize"),
              panels: prop("panels"),
              rootEl: dom.getRootEl(scope),
              orientation: prop("orientation"),
            }),
            panels: context.get("panels"),
          })

        setSize(params, nextSize)
      },

      syncSize(params) {
        const { context, scope, prop, refs } = params
        const rootEl = dom.getRootEl(scope)
        if (!rootEl) return

        const orientation = prop("orientation")
        const groupSize = getGroupSize(rootEl, orientation)
        if (groupSize <= 0) return

        const panels = normalizePanels(prop("panels"), rootEl, orientation)
        context.set("panels", panels)

        const panelIds = getPanelLayout(prop("panels"))
        const sizeProps = JSON.stringify([prop("size") ?? [], prop("defaultSize") ?? []])
        const panelsChanged = refs.get("prevPanelIds") !== panelIds
        const sizePropsChanged = refs.get("prevSizeProps") !== sizeProps

        const controlled = prop("size") != null
        if (controlled || sizePropsChanged || panelsChanged) {
          const cachedLayout = controlled || sizePropsChanged ? undefined : refs.get("layoutCache").get(panelIds)
          const defaultLayout = {
            size: resolvePanelSizes({
              sizes: prop("size") ?? prop("defaultSize"),
              panels: prop("panels"),
              rootEl,
              orientation,
            }),
            groupSize,
          }
          refs.set("requestedLayout", cachedLayout ?? defaultLayout)
        }

        const requestedLayout = refs.get("requestedLayout")!
        const nextSize = validateSizes({
          size: preserveFixedPanelSizes({
            panels,
            prevLayout: requestedLayout.size,
            prevGroupSize: requestedLayout.groupSize,
            nextGroupSize: groupSize,
          }),
          panels,
        })

        const initialLayout = `${panelIds}:${sizeProps}`
        if (refs.get("prevInitialLayout") !== initialLayout) {
          refs.set("initialSize", nextSize)
          refs.set("prevInitialLayout", initialLayout)
        }

        const prevSize = context.get("size")
        if (!isEqual(prevSize, nextSize)) {
          refs.set("suppressOnResize", prop("size") != null || prevSize.length === 0)
          context.set("size", nextSize)
          refs.set("suppressOnResize", false)
        }

        refs.set("prevPanelIds", panelIds)
        refs.set("prevSizeProps", sizeProps)
      },

      setDraggingState({ context, event, prop, scope }) {
        const orientation = prop("orientation")
        const size = context.get("size")
        const resizeTriggerId = event.id
        const resolvedResizeTriggerId = dom.resolveResizeTriggerId(scope, resizeTriggerId, context.get("panels"))
        if (!resolvedResizeTriggerId) return

        const panelGroupEl = dom.getRootEl(scope)
        if (!panelGroupEl) return

        const handleElement = dom.getResizeTriggerEl(scope, resizeTriggerId)
        ensure(handleElement, () => `Drag handle element not found for id "${resizeTriggerId}"`)

        const initialCursorPosition = orientation === "horizontal" ? event.point.x : event.point.y

        context.set("dragState", {
          resizeTriggerId: event.id,
          resolvedResizeTriggerId,
          resizeTriggerRect: handleElement.getBoundingClientRect(),
          initialCursorPosition,
          initialSize: size,
        })
      },

      clearDraggingState({ context }) {
        context.set("dragState", null)
      },

      setKeyboardState({ context, event, scope }) {
        const id = event.id ?? context.get("dragState")?.resizeTriggerId
        if (id == null) return
        context.set("keyboardState", {
          resizeTriggerId: id,
          resolvedResizeTriggerId: dom.resolveResizeTriggerId(scope, id, context.get("panels")),
        })
      },

      clearKeyboardState({ context }) {
        context.set("keyboardState", null)
      },

      collapsePanel(params) {
        const { context, event, refs } = params

        const prevSize = context.get("size")
        const panels = context.get("panels")

        const panel = panels.find((panel) => panel.id === event.id)
        ensure(panel, () => `Panel data not found for id "${event.id}"`)

        if (panel.collapsible) {
          const { collapsedSize = 0, panelSize, pivotIndices } = panelDataHelper(panels, panel, prevSize)

          ensure(panelSize != null, () => `Panel size not found for panel "${panel.id}"`)

          if (!fuzzyNumbersEqual(panelSize, collapsedSize)) {
            refs.get("panelSizeBeforeCollapse").set(panel.id, panelSize)

            const isLastPanel = findPanelDataIndex(panels, panel) === panels.length - 1
            const delta = isLastPanel ? panelSize - collapsedSize : collapsedSize - panelSize

            const nextSize = resizeByDelta({
              delta,
              initialSize: prevSize,
              panels,
              pivotIndices,
              prevSize,
              trigger: "imperative-api",
            })

            if (!isEqual(prevSize, nextSize)) {
              setSize(params, nextSize)
            }
          }
        }
      },

      expandPanel(params) {
        const { context, event, refs } = params

        const panels = context.get("panels")
        const prevSize = context.get("size")

        const panel = panels.find((panel) => panel.id === event.id)
        ensure(panel, () => `Panel data not found for id "${event.id}"`)

        if (panel.collapsible) {
          const {
            collapsedSize = 0,
            panelSize = 0,
            minSize: minSizeFromProps = 0,
            pivotIndices,
          } = panelDataHelper(panels, panel, prevSize)

          const minSize = event.minSize ?? minSizeFromProps

          if (fuzzyNumbersEqual(panelSize, collapsedSize)) {
            // Restore this panel to the size it was before it was collapsed, if possible.
            const prevPanelSize = refs.get("panelSizeBeforeCollapse").get(panel.id)

            const baseSize = prevPanelSize != null && prevPanelSize >= minSize ? prevPanelSize : minSize

            const isLastPanel = findPanelDataIndex(panels, panel) === panels.length - 1
            const delta = isLastPanel ? panelSize - baseSize : baseSize - panelSize

            const nextSize = resizeByDelta({
              delta,
              initialSize: prevSize,
              panels,
              pivotIndices,
              prevSize,
              trigger: "imperative-api",
            })

            if (!isEqual(prevSize, nextSize)) {
              setSize(params, nextSize)
            }
          }
        }
      },

      resizePanel(params) {
        const { context, event, prop, scope } = params

        const prevSize = context.get("size")
        const panels = context.get("panels")

        const panel = getPanelById(panels, event.id)
        const unsafePanelSize = parsePanelSize(event.size, dom.getRootEl(scope), prop("orientation"))
        if (unsafePanelSize == null) return

        const { panelSize, pivotIndices } = panelDataHelper(panels, panel, prevSize)
        ensure(panelSize != null, () => `Panel size not found for panel "${panel.id}"`)

        const isLastPanel = findPanelDataIndex(panels, panel) === panels.length - 1
        const delta = isLastPanel ? panelSize - unsafePanelSize : unsafePanelSize - panelSize

        const nextSize = resizeByDelta({
          delta,
          initialSize: prevSize,
          panels: panels,
          pivotIndices,
          prevSize,
          trigger: "imperative-api",
        })

        if (!isEqual(prevSize, nextSize)) {
          setSize(params, nextSize)
        }
      },

      resetPanelBeforeTrigger(params) {
        const { context, event, refs, scope } = params
        const resizeTriggerId = dom.resolveResizeTriggerId(scope, event.id, context.get("panels"))
        const initialSize = refs.get("initialSize")
        if (!resizeTriggerId || !initialSize) return

        const panels = context.get("panels")
        const prevSize = context.get("size")
        const pivotIndices = splitResizeTriggerId(resizeTriggerId, panels).map((id) =>
          panels.findIndex((panel) => panel.id === id),
        )
        const [beforeIndex] = pivotIndices

        const nextSize = resizeByDelta({
          delta: initialSize[beforeIndex] - prevSize[beforeIndex],
          initialSize: prevSize,
          panels,
          pivotIndices,
          prevSize,
          trigger: "imperative-api",
        })

        if (!isEqual(prevSize, nextSize)) {
          setSize(params, nextSize)
        }
      },

      setPointerValue(params) {
        const { context, event, prop, scope } = params

        const dragState = context.get("dragState")
        if (!dragState) return

        const { resolvedResizeTriggerId, initialSize, initialCursorPosition } = dragState
        const panels = context.get("panels")

        const panelGroupElement = dom.getRootEl(scope)
        ensure(panelGroupElement, () => `Panel group element not found`)

        const pivotIndices = splitResizeTriggerId(resolvedResizeTriggerId, panels).map((id) =>
          panels.findIndex((panel) => panel.id === id),
        )

        const horizontal = prop("orientation") === "horizontal"

        const cursorPosition = horizontal ? event.point.x : event.point.y
        const groupSizeInPixels = getGroupSize(panelGroupElement, prop("orientation"))

        let offsetPixels = cursorPosition - initialCursorPosition
        if (horizontal && prop("dir") === "rtl") offsetPixels = -offsetPixels
        const offsetPercentage = (offsetPixels / groupSizeInPixels) * 100

        const prevSize = context.get("size")

        const nextSize = resizeByDelta({
          delta: offsetPercentage,
          initialSize: initialSize ?? prevSize,
          panels,
          pivotIndices,
          prevSize,
          trigger: "mouse-or-touch",
        })

        if (!isEqual(prevSize, nextSize)) {
          setSize(params, nextSize)
        }
      },

      setKeyboardValue(params) {
        const { context, event } = params

        const panelDataArray = context.get("panels")

        const resizeTriggerId = dom.resolveResizeTriggerId(params.scope, event.id as ResizeTriggerId, panelDataArray)
        if (!resizeTriggerId) return
        const delta = event.delta

        const pivotIndices = splitResizeTriggerId(resizeTriggerId, panelDataArray).map((id) =>
          panelDataArray.findIndex((panelData) => panelData.id === id),
        )

        const prevSize = context.get("size")

        const nextSize = resizeByDelta({
          delta,
          initialSize: prevSize,
          panels: panelDataArray,
          pivotIndices,
          prevSize,
          trigger: "keyboard",
        })

        if (!isEqual(prevSize, nextSize)) {
          setSize(params, nextSize)
        }
      },

      invokeOnResizeEnd({ context, prop, refs, event }) {
        // Read before the transition clears the drag state
        const resizeTriggerId = event.id ?? context.get("dragState")?.resizeTriggerId ?? null
        const reason = event.src as ResizeReason | undefined
        queueMicrotask(() => {
          prop("onResizeEnd")?.({
            size: refs.get("requestedLayout")?.size ?? context.get("size"),
            resizeTriggerId,
            reason,
          })
        })
      },

      invokeOnResizeStart({ prop }) {
        queueMicrotask(() => {
          prop("onResizeStart")?.()
        })
      },

      collapseOrExpandPanel(params) {
        const { context, refs } = params

        const panelDataArray = context.get("panels")
        const sizes = context.get("size")

        const resizeTriggerId = context.get("keyboardState")?.resolvedResizeTriggerId
        const [idBefore, idAfter] = resizeTriggerId ? splitResizeTriggerId(resizeTriggerId, panelDataArray) : []

        const index = panelDataArray.findIndex((panelData) => panelData.id === idBefore)
        if (index === -1) return

        const panelData = panelDataArray[index]
        ensure(panelData, () => `No panel data found for index ${index}`)

        const size = sizes[index]

        const { collapsedSize = 0, collapsible, minSize = 0 } = panelData

        if (size != null && collapsible) {
          const pivotIndices = [idBefore, idAfter].map((id) =>
            panelDataArray.findIndex((panelData) => panelData.id === id),
          )

          const sizeBeforeCollapse = refs.get("panelSizeBeforeCollapse").get(panelData.id)
          const expandSize = sizeBeforeCollapse != null && sizeBeforeCollapse >= minSize ? sizeBeforeCollapse : minSize
          const targetSize = fuzzyNumbersEqual(size, collapsedSize) ? expandSize : collapsedSize

          const nextSize = resizeByDelta({
            delta: targetSize - size,
            initialSize: sizes,
            panels: panelDataArray,
            pivotIndices,
            prevSize: sizes,
            trigger: "keyboard",
          })

          if (!isEqual(sizes, nextSize)) {
            setSize(params, nextSize)
          }
        }
      },

      setGlobalCursor(params) {
        const { context, scope, prop } = params
        const registry = prop("registry")
        // Don't set cursor when registry is enabled - registry manages cursor globally
        if (registry) return

        const dragState = context.get("dragState")
        if (!dragState) return

        const panels = context.get("panels")
        const horizontal = prop("orientation") === "horizontal"

        const [idBefore] = splitResizeTriggerId(dragState.resolvedResizeTriggerId, panels)
        const indexBefore = panels.findIndex((panel) => panel.id === idBefore)
        const panel = panels[indexBefore]

        const size = context.get("size")
        const aria = getAriaValue(size, panels, dragState.resolvedResizeTriggerId)

        const isAtMin =
          fuzzyNumbersEqual(aria.valueNow, aria.valueMin) || fuzzyNumbersEqual(aria.valueNow, panel.collapsedSize)

        const isAtMax = fuzzyNumbersEqual(aria.valueNow, aria.valueMax)
        const state: CursorState = { isAtMin, isAtMax }
        dom.setupGlobalCursor(scope, { state, horizontal, dir: prop("dir"), nonce: prop("nonce") })
      },

      clearGlobalCursor({ scope }) {
        dom.removeGlobalCursor(scope)
      },

      focusNextResizeTrigger({ event, scope }) {
        const resizeTriggers = dom.getResizeTriggerEls(scope).filter((el) => !el.hasAttribute("data-disabled"))
        const index = resizeTriggers.findIndex((el) => el.dataset.id === event.id)
        const handleEl = event.shiftKey ? prev(resizeTriggers, index) : next(resizeTriggers, index)
        handleEl?.focus()
      },
    },
  },
})

function setSize(params: Params<SplitterSchema>, sizes: number[]) {
  const { refs, prop, context, scope, event } = params
  // Set on every event that resizes; absent when the splitter refits on its own
  const reason = event.src as ResizeReason | undefined

  const panelsArray = context.get("panels")
  const onCollapse = prop("onCollapse")
  const onExpand = prop("onExpand")
  const onResize = prop("onResize")
  const onResizeStart = prop("onResizeStart")
  const onResizeEnd = prop("onResizeEnd")

  const panelIdToLastNotifiedSizeMap = refs.get("panelIdToLastNotifiedSizeMap")
  const prevSizes = context.get("size")

  // Check if this is a programmatic resize (not user interaction)
  const dragState = context.get("dragState")
  const keyboardState = context.get("keyboardState")
  const isProgrammatic = dragState === null && keyboardState === null
  const requestedLayout = { size: sizes, groupSize: getGroupSize(dom.getRootEl(scope), prop("orientation")) }
  refs.set("requestedLayout", requestedLayout)
  refs.get("layoutCache").set(getPanelLayout(prop("panels")), requestedLayout)

  // Call onResizeStart for programmatic resizes
  if (isProgrammatic && onResizeStart) {
    queueMicrotask(() => {
      onResizeStart()
    })
  }

  if (prop("size") == null) {
    refs.set("resizeReason", reason)
    context.set("size", sizes)
    refs.set("resizeReason", undefined)
  } else if (onResize) {
    const sizesBeforeCollapse = refs.get("panelSizeBeforeCollapse")
    const expandToSizes = Object.fromEntries(sizesBeforeCollapse.entries())
    const resizeTriggerId = dragState?.resizeTriggerId ?? null
    const layout = getPanelLayout(prop("panels"))

    onResize({
      size: sizes,
      layout,
      resizeTriggerId,
      expandToSizes,
      reason,
    })
  }

  sizes.forEach((size, index) => {
    const panelData = panelsArray[index]
    ensure(panelData, () => `Panel data not found for index ${index}`)

    const { collapsedSize = 0, collapsible, id: panelId } = panelData

    // Fall back to the current size so the first change can still notify
    const lastNotifiedSize = panelIdToLastNotifiedSizeMap.get(panelId) ?? prevSizes[index]
    if (lastNotifiedSize == null || size !== lastNotifiedSize) {
      panelIdToLastNotifiedSizeMap.set(panelId, size)

      if (collapsible && lastNotifiedSize != null) {
        if (fuzzyNumbersEqual(lastNotifiedSize, collapsedSize) && !fuzzyNumbersEqual(size, collapsedSize)) {
          onExpand?.({ panelId, size })
        }

        if (!fuzzyNumbersEqual(lastNotifiedSize, collapsedSize) && fuzzyNumbersEqual(size, collapsedSize)) {
          const dragStartSize = dragState?.initialSize[index]
          const sizeBeforeCollapse =
            dragStartSize != null && !fuzzyNumbersEqual(dragStartSize, collapsedSize) ? dragStartSize : lastNotifiedSize
          refs.get("panelSizeBeforeCollapse").set(panelId, sizeBeforeCollapse)
          onCollapse?.({ panelId, size })
        }
      }
    }
  })

  // Call onResizeEnd for programmatic resizes
  if (isProgrammatic && onResizeEnd) {
    queueMicrotask(() => {
      onResizeEnd({
        size: sizes,
        resizeTriggerId: null, // Programmatic changes don't have a resize trigger
        reason,
      })
    })
  }
}
