import { createMachine, type Params } from "@zag-js/core"
import { addDomEvent, AnimationFrame, contains, getElementRect, Timeout } from "@zag-js/dom-query"
import { disableTextSelection, trackDrag } from "@zag-js/dom-query/drag"
import { inertOutside } from "@zag-js/dom-query/inert"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import { createAutoScroll } from "@zag-js/dom-query/scroll"
import type { Point } from "@zag-js/types"
import { nextIndex, prevIndex } from "@zag-js/utils/array"
import { createRect, distance as pointDistance, type Rect } from "@zag-js/utils/geometry"
import * as dom from "./dnd.dom"
import { defaultTranslations, treeTranslations } from "./dnd.translations"
import type {
  DndSchema,
  DropEntry,
  DropIndicatorDetails,
  DropPlacement,
  IntlTranslations,
  TreeDropContext,
} from "./dnd.types"
import { closestEdge, closestGrid, midpointPlacement } from "./utils/collision"
import { getMoveTarget } from "./utils/move-target"
import {
  clampDepth,
  getSourceIndex,
  getTreeDrops,
  getTreeGap,
  getTreeSpots,
  getTreeStartSpot,
  isDraggedRow,
  type TreeDrop,
  type TreeGap,
  type TreeRow,
} from "./utils/tree-drop"

type ActionParams = Params<DndSchema>

export const machine = createMachine<DndSchema>({
  props({ props }) {
    return {
      orientation: "vertical",
      dropPlacements: ["before", "after"],
      edgeThreshold: 5,
      indent: 24,
      scrollThreshold: 20,
      scrollMaxSpeed: 6,
      stickyDelay: 150,
      dragOverDelay: 500,
      isActivationKey: (event) => event.key === "Enter" || event.key === " ",
      ...props,
    }
  },

  initialState() {
    return "idle"
  },

  context({ bindable }) {
    return {
      dragSource: bindable<string | null>(() => ({ defaultValue: null })),
      dropTarget: bindable<string | null>(() => ({ defaultValue: null })),
      dropPlacement: bindable<DropPlacement | null>(() => ({ defaultValue: null })),
      dropIndicator: bindable<DropIndicatorDetails | null>(() => ({ defaultValue: null })),
      pointerPosition: bindable<Point | null>(() => ({ defaultValue: null })),
    }
  },

  refs() {
    return {
      gapAnchor: null,
      treeSpot: null,
      treeDepth: 1,
      liveRegion: null,
      ariaHideCleanup: null,
      pointerOrigin: null,
      pointerId: null,
      announceTimer: Timeout.create(),
      stickyTimer: Timeout.create(),
      dragOverTimer: Timeout.create(),
      dragOverTarget: null,
      pendingValue: undefined,
      dragOffset: null,
      dragRect: null,
      didDrop: false,
      autoScrollMove: null,
      dropTargetSequence: [],
      dropTargetIndex: -1,
      focusFrame: AnimationFrame.create(),
    }
  },

  exit: ["cancelFocusFrame", "cancelTimers"],

  on: {
    "DRAG.CANCEL": {
      target: "idle",
      actions: ["invokeOnDragEnd", "announceCancel", "restoreAriaHidden", "clearDragState"],
    },
  },

  states: {
    idle: {
      on: {
        "DRAG.START": [
          {
            guard: "hasActivationConstraint",
            target: "pointer:pending",
            actions: ["setPendingSource"],
          },
          {
            target: "pointer:dragging",
            actions: ["setDragSource", "invokeOnDragStart", "announcePickup"],
          },
        ],
        "KEYBOARD.GRAB": {
          target: "keyboard:session",
          actions: ["setDragSource", "buildDropSequence", "invokeOnDragStart", "announcePickup"],
        },
        "ITEM.MOVE": {
          actions: ["moveItem"],
        },
      },
    },

    "pointer:pending": {
      effects: ["trackDrag", "waitForActivationDelay", "trackEscapeKey"],
      on: {
        "POINTER.MOVE": {
          guard: "isActivationThresholdMet",
          target: "pointer:dragging",
          actions: ["setDragSource", "invokeOnDragStart", "announcePickup"],
        },
        "ACTIVATION.DELAY_MET": {
          target: "pointer:dragging",
          actions: ["setDragSource", "invokeOnDragStart", "announcePickup"],
        },
        "POINTER.UP": {
          target: "idle",
          actions: ["clearDragState"],
        },
      },
    },

    "pointer:dragging": {
      effects: ["trackDrag", "setupAutoScroll", "trackEscapeKey", "disableTextSelection"],
      on: {
        "POINTER.MOVE": {
          actions: [
            "updatePointerPosition",
            "updateDropTargetFromPointer",
            "autoScroll",
            "announceDropTargetDebounced",
            "invokeOnDragOverDebounced",
          ],
        },
        AUTO_SCROLL: {
          actions: ["updateDropTargetFromPointer", "announceDropTargetDebounced", "invokeOnDragOverDebounced"],
        },
        "POINTER.UP": [
          {
            guard: "hasValidTarget",
            target: "idle",
            actions: ["commitDrop", "invokeOnDragEnd", "clearDragState"],
          },
          {
            target: "idle",
            actions: ["invokeOnDragEnd", "announceCancel", "clearDragState"],
          },
        ],
      },
    },

    "keyboard:session": {
      effects: ["ariaHideOutside"],
      on: {
        "KEYBOARD.TAB_NEXT": {
          actions: ["cycleNextTarget", "announceDropTarget"],
        },
        "KEYBOARD.TAB_PREV": {
          actions: ["cyclePrevTarget", "announceDropTarget"],
        },
        "KEYBOARD.ARROW_NEXT": {
          actions: ["cycleNextPlacement", "announceDropTarget"],
        },
        "KEYBOARD.ARROW_PREV": {
          actions: ["cyclePrevPlacement", "announceDropTarget"],
        },
        "KEYBOARD.GRID_DOWN": {
          actions: ["cycleGridDown", "announceDropTarget"],
        },
        "KEYBOARD.GRID_UP": {
          actions: ["cycleGridUp", "announceDropTarget"],
        },
        "KEYBOARD.TREE_MOVE": {
          actions: ["moveInTree", "announceDropTarget"],
        },
        "KEYBOARD.TREE_DEPTH": {
          actions: ["changeTreeDepth", "announceDropTarget"],
        },
        "KEYBOARD.DROP": [
          {
            guard: "hasValidTarget",
            target: "idle",
            actions: ["commitDrop", "invokeOnDragEnd", "restoreAriaHidden", "focusDragSource", "clearDragState"],
          },
          {
            target: "idle",
            actions: ["invokeOnDragEnd", "announceCancel", "restoreAriaHidden", "focusDragSource", "clearDragState"],
          },
        ],
        "KEYBOARD.CANCEL": {
          target: "idle",
          actions: ["invokeOnDragEnd", "announceCancel", "restoreAriaHidden", "clearDragState", "focusDragSource"],
        },
      },
    },
  },

  implementations: {
    guards: {
      hasValidTarget({ context }) {
        return context.get("dropTarget") != null && context.get("dropPlacement") != null
      },
      hasActivationConstraint({ prop }) {
        const constraint = prop("activationConstraint")
        return constraint != null && (constraint.distance != null || constraint.delay != null)
      },
      isActivationThresholdMet({ event, refs, prop }) {
        const constraint = prop("activationConstraint")
        if (!constraint) return true

        const origin = refs.get("pointerOrigin")
        if (!origin) return true

        // Distance threshold
        if (constraint.distance != null) {
          const dist = pointDistance(event.point, origin)
          return dist >= constraint.distance
        }

        return true
      },
    },

    effects: {
      trackEscapeKey({ scope, send }) {
        const doc = scope.getDoc()
        const onKeyDown = (event: KeyboardEvent) => {
          if (event.key === "Escape") {
            event.preventDefault()
            send({ type: "DRAG.CANCEL" })
          }
        }
        return addDomEvent(doc, "keydown", onKeyDown, true)
      },

      trackDrag({ scope, send, refs }) {
        const doc = scope.getDoc()
        return trackDrag(doc, {
          startPoint: refs.get("pointerOrigin") ?? { x: 0, y: 0 },
          pointerId: refs.get("pointerId") ?? undefined,
          onMove({ point }) {
            send({ type: "POINTER.MOVE", point })
          },
          onEnd({ point, cancelled }) {
            // a cancel must not drop
            if (cancelled) send({ type: "DRAG.CANCEL" })
            else send({ type: "POINTER.UP", point })
          },
        })
      },

      waitForActivationDelay({ prop, send }) {
        const constraint = prop("activationConstraint")
        if (!constraint?.delay) return

        const timer = Timeout.create()
        timer.start(constraint.delay, () => {
          send({ type: "ACTIVATION.DELAY_MET" })
        })
        return timer.cancel
      },

      setupAutoScroll({ scope, prop, refs, context, send }) {
        const scrollThreshold = prop("scrollThreshold")
        if (!scrollThreshold) return

        const rootEl = dom.getRootEl(scope)
        if (!rootEl) return

        const autoScroll = createAutoScroll(rootEl, {
          threshold: scrollThreshold,
          maxSpeed: prop("scrollMaxSpeed"),
          onScroll() {
            const point = context.get("pointerPosition")
            if (!point) return
            send({ type: "AUTO_SCROLL", point })
          },
        })
        if (!autoScroll) return

        refs.set("autoScrollMove", autoScroll.move)

        return () => {
          autoScroll.stop()
          refs.set("autoScrollMove", null)
        }
      },

      disableTextSelection({ scope }) {
        const doc = scope.getDoc()
        return disableTextSelection({
          doc,
          target: doc.documentElement,
        })
      },

      ariaHideOutside({ scope, context, refs }) {
        const dragSourceValue = context.get("dragSource")
        if (!dragSourceValue) return

        const sourceEl = dom.getDraggableEl(scope, dragSourceValue)
        const targetEls = dom.getDropTargetEls(scope)
        const elements = [sourceEl, ...targetEls].filter(Boolean) as HTMLElement[]

        if (elements.length === 0) return

        const cleanup = inertOutside(elements, { defer: true })
        refs.set("ariaHideCleanup", cleanup)

        return () => {
          cleanup()
          refs.set("ariaHideCleanup", null)
        }
      },
    },

    actions: {
      setPendingSource({ event, refs }) {
        refs.set("pointerOrigin", event.point ?? null)
        refs.set("pointerId", event.pointerId ?? null)
        // Store the pending value on pointerOrigin; dragSource stays null until activated
        refs.set("pendingValue", event.value)

        if (!refs.get("liveRegion")) {
          refs.set("liveRegion", createLiveRegion({ level: "assertive" }))
        }
      },

      setDragSource(params) {
        const { context, event, refs } = params
        // Use event.value if available (direct start), or pendingValue (from pending state)
        const value = event.value ?? refs.get("pendingValue")
        const origin = refs.get("pointerOrigin") ?? event.point ?? null
        context.set("dragSource", value)
        refs.set("pointerOrigin", origin)
        // an activating move doesn't carry the pointer, so keep the press's
        if (event.pointerId != null) refs.set("pointerId", event.pointerId)
        refs.set("dragOffset", getDragOffset(params, value, origin))
        refs.set("dragRect", getDragRect(params, value))
        refs.set("pendingValue", undefined)

        if (!refs.get("liveRegion")) {
          refs.set("liveRegion", createLiveRegion({ level: "assertive" }))
        }
      },

      clearDragState(params) {
        const { context, refs } = params
        context.set("dragSource", null)
        clearDropTarget(context)
        context.set("pointerPosition", null)
        refs.set("gapAnchor", null)
        refs.set("treeSpot", null)
        refs.set("pointerOrigin", null)
        refs.set("pointerId", null)
        refs.set("pendingValue", undefined)
        refs.set("dragOffset", null)
        refs.set("dragRect", null)
        refs.set("dropTargetSequence", [])
        refs.set("dropTargetIndex", -1)

        refs.get("stickyTimer").cancel()
        refs.get("announceTimer").cancel()
        clearDragOverTimer(params)
      },

      updatePointerPosition({ context, event }) {
        if (event.point) {
          context.set("pointerPosition", event.point)
        }
      },

      autoScroll({ event, refs }) {
        const move = refs.get("autoScrollMove")
        if (move && event.point) {
          move(event.point.x, event.point.y)
        }
      },

      updateDropTargetFromPointer(params) {
        const { context, event, scope, prop, refs } = params
        if (prop("getValuePath")) {
          updateTreeDropTarget(params)
          return
        }

        const source = context.get("dragSource")!

        const allEntries = dom.getDropEntries(scope)
        const selectedValues = prop("selectedValues")
        const dragValues = selectedValues?.includes(source) ? new Set(selectedValues) : new Set([source])
        const allowDropOn = prop("dropPlacements").includes("on")

        const isGrid = prop("columnCount") != null
        const isMultiDrag = dragValues.size > 1
        const entries = isMultiDrag ? allEntries.filter((e) => !dragValues.has(e.value)) : allEntries

        let result =
          isGrid && !prop("collisionStrategy")
            ? (() => {
                const dragRect = refs.get("dragRect")
                if (!dragRect) return null
                return closestGrid(event.point, allEntries, {
                  edgeThreshold: prop("edgeThreshold"),
                  allowDropOn,
                  orientation: "horizontal",
                  activeValue: source,
                  dragValues,
                  activeRect: getProjectedRect(dragRect, refs.get("pointerOrigin"), event.point),
                })
              })()
            : (prop("collisionStrategy") ?? closestEdge)(event.point, entries, {
                edgeThreshold: prop("edgeThreshold"),
                allowDropOn,
                orientation: prop("orientation"),
              })

        if (result) {
          let hit = result
          if (dragValues.has(hit.value) && (isMultiDrag || hit.placement === "on")) return
          if (!isMultiDrag && hit.value === source) {
            clearDropTarget(context)
            return
          }

          if (!canDropAt(params, { target: hit.value, placement: hit.placement })) {
            if (hit.placement !== "on") return
            const entry = entries.find((item) => item.value === hit.value)
            if (!entry) return
            const fallback = midpointPlacement(event.point, entry.rect, prop("orientation"))
            if (!canDropAt(params, { target: hit.value, placement: fallback })) return
            hit = { value: hit.value, placement: fallback }
          }

          refs.get("stickyTimer").cancel()
          context.set("dropTarget", hit.value)
          context.set("dropPlacement", hit.placement)
        } else {
          startStickyTimer(params)
        }
      },

      buildDropSequence(params) {
        const { scope, refs, event, prop } = params
        if (prop("getValuePath")) {
          setTreeStart(params)
          return
        }

        const source = event.value as string
        const selectedValues = prop("selectedValues")
        const dragValues = selectedValues?.includes(source) ? new Set(selectedValues) : new Set([source])
        const els = dom.getDropTargetEls(scope)
        const values: string[] = []
        for (const el of els) {
          const value = el.dataset.value
          if (!value || el.dataset.disabled) continue
          if (dragValues.has(value)) continue
          if (!getFirstAllowedPlacement(params, value)) continue
          values.push(value)
        }
        refs.set("dropTargetSequence", values)
        refs.set("dropTargetIndex", -1)
      },

      cycleNextTarget(params) {
        cycleTarget(params, nextIndex)
      },

      cyclePrevTarget(params) {
        cycleTarget(params, prevIndex)
      },

      cycleGridDown(params) {
        cycleTarget(params, nextIndex, true)
      },

      cycleGridUp(params) {
        cycleTarget(params, prevIndex, true)
      },

      moveInTree,
      changeTreeDepth,

      cycleNextPlacement(params) {
        cyclePlacement(params, 1)
      },

      cyclePrevPlacement(params) {
        cyclePlacement(params, -1)
      },

      commitDrop(params) {
        const { context, prop, refs } = params
        const source = context.get("dragSource")!
        const target = context.get("dropTarget")!
        const placement = context.get("dropPlacement")!
        const values = getDragValues(params)

        prop("onDrop")?.({ source, values, target, placement })
        refs.set("didDrop", true)

        const t = getTranslations(params)
        const message = t.drop({
          source: getLabel(params, source),
          target: getLabel(params, target),
          placement,
          tree: getTreeContext(params, target, placement),
        })
        refs.get("liveRegion")?.announce(message)
      },

      moveItem(params) {
        const { event, prop, refs, scope } = params
        const selectedValues = prop("selectedValues")
        const values = selectedValues?.includes(event.value) ? selectedValues : [event.value]
        const order = dom.getDraggableEls(scope).map((el) => el.dataset.value!)

        const moveTarget = getMoveTarget(order, values, { value: event.value, to: event.to })
        if (!moveTarget) return

        const { target, placement } = moveTarget
        if (prop("canDrop")?.({ source: event.value, values, target, placement }) === false) return

        // Moves from a button or menu keep focus there
        const itemEl = dom.getDraggableEl(scope, event.value)
        const hadFocus = contains(itemEl, scope.getActiveElement())

        prop("onDrop")?.({ source: event.value, values, target, placement })

        if (!refs.get("liveRegion")) {
          refs.set("liveRegion", createLiveRegion({ level: "assertive" }))
        }
        const t = getTranslations(params)
        const message = t.drop({
          source: getLabel(params, event.value),
          target: getLabel(params, target),
          placement,
        })
        refs.get("liveRegion")?.announce(message)

        // The framework may re-insert the item, which drops focus
        if (!hadFocus) return
        refs.get("focusFrame").request(() => {
          dom.focusDraggable(scope, event.value)
        })
      },

      invokeOnDragStart(params) {
        const { context, prop } = params
        prop("onDragStart")?.({ source: context.get("dragSource")!, values: getDragValues(params) })
      },

      invokeOnDragOverDebounced(params) {
        const { context, prop, refs } = params
        const target = context.get("dropTarget")
        const placement = context.get("dropPlacement")

        // Small movements over the same target don't restart the delay
        const current = refs.get("dragOverTarget")
        if (current && current.value === target && current.placement === placement) return

        clearDragOverTimer(params)
        if (!target || !placement) return
        refs.set("dragOverTarget", { value: target, placement })

        refs.get("dragOverTimer").start(prop("dragOverDelay"), () => {
          prop("onDragOver")?.({
            source: context.get("dragSource")!,
            values: getDragValues(params),
            target,
            placement,
          })
        })
      },

      invokeOnDragEnd(params) {
        const { context, prop, refs } = params
        const source = context.get("dragSource")
        if (!source) return
        const didDrop = !!refs.get("didDrop")
        prop("onDragEnd")?.({
          source,
          values: getDragValues(params),
          target: didDrop ? context.get("dropTarget") : null,
          placement: didDrop ? context.get("dropPlacement") : null,
          dropped: didDrop,
        })
        refs.set("didDrop", false)
      },

      announcePickup(params) {
        const { context, refs } = params
        const source = context.get("dragSource")
        if (!source) return

        const t = getTranslations(params)
        const values = getDragValues(params)
        const label = values.length > 1 ? `${values.length} items` : getLabel(params, source)
        refs.get("liveRegion")?.announce(t.pickup(label))
      },

      announceDropTarget(params) {
        announceDropTarget(params, true)
      },

      announceDropTargetDebounced(params) {
        const { refs, prop } = params
        refs.get("announceTimer").start(prop("dragOverDelay"), () => announceDropTarget(params, false))
      },

      announceCancel(params) {
        const { context, refs } = params
        const source = context.get("dragSource")
        if (!source) return

        const t = getTranslations(params)
        const label = getLabel(params, source)
        refs.get("liveRegion")?.announce(t.cancel(label))
      },

      restoreAriaHidden({ refs }) {
        const cleanup = refs.get("ariaHideCleanup")
        cleanup?.()
        refs.set("ariaHideCleanup", null)
      },

      focusDragSource({ context, scope, refs }) {
        const source = context.get("dragSource")
        if (!source) return
        refs.get("focusFrame").request(() => {
          dom.focusDraggable(scope, source)
        })
      },

      cancelTimers({ refs }) {
        refs.get("stickyTimer").cancel()
        refs.get("announceTimer").cancel()
        refs.get("dragOverTimer").cancel()
      },

      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },
    },
  },
})

function getTranslations({ prop }: ActionParams): IntlTranslations {
  return { ...defaultTranslations, ...(prop("getValuePath") && treeTranslations), ...prop("translations") }
}

function getTreeContext(params: ActionParams, target: string, placement: DropPlacement): TreeDropContext | undefined {
  const path = params.prop("getValuePath")?.(target)
  if (!path) return
  if (placement === "on") return { parent: getLabel(params, target), depth: path.length + 1 }
  const parent = path[path.length - 2]
  return { parent: parent == null ? null : getLabel(params, parent), depth: path.length }
}

function getDragValues(params: ActionParams): string[] {
  const source = params.context.get("dragSource")
  if (!source) return []
  const selectedValues = params.prop("selectedValues")
  return selectedValues?.includes(source) ? selectedValues : [source]
}

interface DropPosition {
  target: string
  placement: DropPlacement
}

function canDropAt(params: ActionParams, { target, placement }: DropPosition): boolean {
  const { context, prop } = params
  const canDrop = prop("canDrop")
  if (!canDrop) return true
  return canDrop({ source: context.get("dragSource")!, values: getDragValues(params), target, placement })
}

function getFirstAllowedPlacement(params: ActionParams, target: string): DropPlacement | null {
  return params.prop("dropPlacements").find((placement) => canDropAt(params, { target, placement })) ?? null
}

function getLabel(params: ActionParams, value: string): string {
  const getValueText = params.prop("getValueText")
  if (getValueText) return getValueText(value)
  const el = dom.getDraggableEl(params.scope, value)
  return el?.textContent?.trim() ?? value
}

function getDragOffset(params: ActionParams, value: string, point: Point | null): Point | null {
  if (!point) return null
  const el = dom.getDraggableEl(params.scope, value)
  if (!el) return null
  const rect = el.getBoundingClientRect()
  return { x: point.x - rect.left, y: point.y - rect.top }
}

function getDragRect(params: ActionParams, value: string): Rect | null {
  const el = dom.getDraggableEl(params.scope, value)
  if (!el) return null
  return getElementRect(el)
}

function getProjectedRect(rect: Rect, origin: Point | null, point: Point): Rect {
  const dx = point.x - (origin?.x ?? point.x)
  const dy = point.y - (origin?.y ?? point.y)
  return createRect({ x: rect.x + dx, y: rect.y + dy, width: rect.width, height: rect.height })
}

function clearDropTarget(context: ActionParams["context"]) {
  context.set("dropTarget", null)
  context.set("dropPlacement", null)
  context.set("dropIndicator", null)
}

function clearDragOverTimer({ refs }: ActionParams) {
  refs.get("dragOverTimer").cancel()
  refs.set("dragOverTarget", null)
}

function startStickyTimer(params: ActionParams) {
  const { context, prop, refs } = params
  const stickyTimer = refs.get("stickyTimer")
  if (!context.get("dropTarget") || stickyTimer.isActive()) return
  stickyTimer.start(prop("stickyDelay"), () => {
    clearDropTarget(context)
    clearDragOverTimer(params)
  })
}

function getTreeRows({ prop }: ActionParams, entries: DropEntry[]): TreeRow[] {
  const getValuePath = prop("getValuePath")!
  return entries.map(({ value }) => ({ value, path: getValuePath(value) }))
}

function getKeyboardTreeRows({ prop, scope }: ActionParams): TreeRow[] {
  const getValuePath = prop("getValuePath")!
  return dom.getVisibleDropValues(scope).map((value) => ({ value, path: getValuePath(value) }))
}

function setTreeDrop({ context }: ActionParams, drop: TreeDrop) {
  context.set("dropTarget", drop.target)
  context.set("dropPlacement", drop.placement)
  context.set("dropIndicator", drop.indicator)
}

function setTreeDropOn({ context }: ActionParams, value: string) {
  context.set("dropTarget", value)
  context.set("dropPlacement", "on")
  context.set("dropIndicator", null)
}

function setTreeStart(params: ActionParams) {
  const { event, prop, refs } = params
  const rows = getKeyboardTreeRows(params)
  const dragValues = new Set(getDragValues(params))
  refs.set("treeSpot", getTreeStartSpot({ rows, dragValues, source: event.value }))
  refs.set("treeDepth", prop("getValuePath")!(event.value).length)
}

/** Steps past the spots `canDrop` refuses. Stops where the item started, with no drop target */
function moveInTree(params: ActionParams) {
  const { event, prop, refs, scope } = params
  const dragValues = new Set(getDragValues(params))
  const hasGaps = prop("dropPlacements").some((placement) => placement !== "on")

  const rows = getKeyboardTreeRows(params)
  const spots = getTreeSpots({ rows, dragValues })
  const sourceIndex = getSourceIndex(rows, dragValues)

  // An open folder checks the gap below it too, so keep the last result
  let last: { index: number; placement: DropPlacement; result: TreeGapResult | null } | undefined
  const findDrop = (index: number, placement: DropPlacement) => {
    if (last?.index === index && last.placement === placement) return last.result
    const gap = hasGaps ? getTreeGap({ rows, index, placement, dragValues }) : null
    const result = gap && findTreeGapDrop(params, { rows, gap, sourceIndex })
    last = { index, placement, result }
    return result
  }

  const current = refs.get("treeSpot")
  let index = spots.findIndex((spot) => spot.value === current?.value && spot.placement === current.placement)
  if (index === -1 && event.step < 0) index = spots.length

  for (let i = 0; i < spots.length; i++) {
    index += event.step
    if (event.loop) index = (index + spots.length) % spots.length
    // In a virtual tree, the last row on the page isn't the last row of the tree
    const spot = spots[index]
    if (!spot) return
    if (spot.placement === "on") {
      // The gap below an open folder is already inside it
      if (spot.isOpen && findDrop(spot.index, "after")) continue
      if (!isDropAllowed(params, { target: spot.value, placement: "on" })) continue
      setTreeDropOn(params, spot.value)
    } else {
      const result = findDrop(spot.index, spot.placement)
      if (!result) continue
      applyTreeGapDrop(params, result)
    }

    refs.set("treeSpot", { value: spot.value, placement: spot.placement })
    dom.focusDropTarget(scope, spot.value)
    return
  }
}

function changeTreeDepth(params: ActionParams) {
  const { context, event, refs } = params
  const spot = refs.get("treeSpot")
  if (!spot || spot.placement === "on") return

  const rows = getKeyboardTreeRows(params)
  const dragValues = new Set(getDragValues(params))
  const index = rows.findIndex((row) => row.value === spot.value)
  const gap = getTreeGap({ rows, index, placement: spot.placement, dragValues })
  if (!gap) return

  const { minDepth, maxDepth } = gap
  const sourceIndex = getSourceIndex(rows, dragValues)
  // The level shown can differ from `treeDepth` when that one isn't allowed
  const current = context.get("dropIndicator")?.depth ?? clampDepth(refs.get("treeDepth"), minDepth, maxDepth)

  for (let depth = current + event.step; depth >= minDepth && depth <= maxDepth; depth += event.step) {
    const result = findTreeDropAtDepth(params, { rows, gap, sourceIndex, depth })
    if (!result) continue
    refs.set("treeDepth", depth)
    applyTreeGapDrop(params, result)
    return
  }
}

function isDropAllowed(params: ActionParams, position: DropPosition): boolean {
  return params.prop("dropPlacements").includes(position.placement) && canDropAt(params, position)
}

interface TreeGapDropOptions {
  rows: TreeRow[]
  gap: TreeGap
  sourceIndex: number
}

interface TreeGapResult {
  /** `null` when the item is already there */
  drop: TreeDrop | null
}

/** Returns null when the drop isn't allowed at that level */
function findTreeDropAtDepth(
  params: ActionParams,
  options: TreeGapDropOptions & { depth: number },
): TreeGapResult | null {
  const { rows, gap, sourceIndex, depth } = options
  const drops = getTreeDrops({ rows, gap, sourceIndex, steps: depth - gap.depth })
  if (drops.length === 0) return { drop: null }

  const drop = drops.find((candidate) => isDropAllowed(params, candidate))
  return drop ? { drop } : null
}

/** Tries the level the user is on, then the nearest others. Returns null when none is allowed */
function findTreeGapDrop(params: ActionParams, options: TreeGapDropOptions): TreeGapResult | null {
  const { minDepth, maxDepth } = options.gap
  const start = clampDepth(params.refs.get("treeDepth"), minDepth, maxDepth)

  for (let distance = 0; distance <= maxDepth - minDepth; distance++) {
    const shallower = start - distance
    if (shallower >= minDepth) {
      const result = findTreeDropAtDepth(params, { ...options, depth: shallower })
      if (result) return result
    }

    const deeper = start + distance
    if (distance > 0 && deeper <= maxDepth) {
      const result = findTreeDropAtDepth(params, { ...options, depth: deeper })
      if (result) return result
    }
  }

  return null
}

function applyTreeGapDrop(params: ActionParams, { drop }: TreeGapResult) {
  if (drop) setTreeDrop(params, drop)
  else clearDropTarget(params.context)
}

function updateTreeDropTarget(params: ActionParams) {
  const { context, event, scope, prop, refs } = params
  const { point } = event
  const dragValues = new Set(getDragValues(params))
  const placements = prop("dropPlacements")

  const entries = dom.getDropEntries(scope, true)
  const rows = getTreeRows(params, entries)

  let hit = (prop("collisionStrategy") ?? closestEdge)(point, entries, {
    edgeThreshold: prop("edgeThreshold"),
    allowDropOn: placements.includes("on"),
    orientation: prop("orientation"),
  })
  const index = rows.findIndex((row) => row.value === hit?.value)
  if (!hit || index === -1) {
    startStickyTimer(params)
    return
  }
  refs.get("stickyTimer").cancel()

  if (hit.placement === "on") {
    if (!isDraggedRow(rows[index], dragValues) && isDropAllowed(params, { target: hit.value, placement: "on" })) {
      refs.set("gapAnchor", null)
      setTreeDropOn(params, hit.value)
      return
    }
    hit = { value: hit.value, placement: midpointPlacement(point, entries[index].rect, prop("orientation")) }
  }

  const gap = getTreeGap({ rows, index, placement: hit.placement, dragValues })
  if (!gap || !placements.some((placement) => placement !== "on")) {
    clearDropTarget(context)
    return
  }

  const above = gap.above?.value
  const anchor = refs.get("gapAnchor")
  const anchorX = anchor && anchor.above === above ? anchor.x : point.x

  const indent = prop("indent") * (prop("dir") === "rtl" ? -1 : 1)
  const moved = Math.trunc((point.x - anchorX) / indent)
  const steps = Math.max(gap.minDepth - gap.depth, Math.min(moved, gap.maxDepth - gap.depth))
  // Past the last level that fits, so moving back takes effect right away
  refs.set("gapAnchor", { above, x: steps === moved ? anchorX : point.x - steps * indent })

  const drops = getTreeDrops({ rows, gap, sourceIndex: getSourceIndex(rows, dragValues), steps })
  const drop = drops.find((candidate) => isDropAllowed(params, candidate))
  if (!drop) {
    clearDropTarget(context)
    return
  }

  setTreeDrop(params, drop)
}

function cycleTarget(params: ActionParams, getIndex: typeof nextIndex, grid = false) {
  const { context, refs, prop, scope } = params
  const sequence = refs.get("dropTargetSequence")
  if (sequence.length === 0) return

  const options = grid ? { step: prop("columnCount") ?? 1, loop: false } : undefined
  const index = getIndex(sequence, refs.get("dropTargetIndex"), options)
  const target = sequence[index]

  refs.set("dropTargetIndex", index)
  context.set("dropTarget", target)
  context.set("dropPlacement", getFirstAllowedPlacement(params, target))
  dom.focusDropTarget(scope, target)
}

function cyclePlacement(params: ActionParams, step: -1 | 1) {
  const { context, prop } = params
  const placements = prop("dropPlacements")
  const current = context.get("dropPlacement")
  const target = context.get("dropTarget")
  if (!current || !target || placements.length <= 1) return

  let index = placements.indexOf(current)

  for (let i = 0; i < placements.length; i++) {
    index = (index + step + placements.length) % placements.length
    const candidate = placements[index]
    if (canDropAt(params, { target, placement: candidate })) {
      context.set("dropPlacement", candidate)
      return
    }
  }
}

function announceDropTarget(params: ActionParams, announceOrigin: boolean) {
  const { context, refs } = params
  const target = context.get("dropTarget")
  const placement = context.get("dropPlacement")
  const source = context.get("dragSource")
  if (!source || (!announceOrigin && (!target || !placement))) return

  const t = getTranslations(params)
  const sourceLabel = getLabel(params, source)
  if (!target || !placement) {
    refs.get("liveRegion")?.announce(t.dragOrigin(sourceLabel))
    return
  }

  const message = t.dragOver({
    source: sourceLabel,
    target: getLabel(params, target),
    placement,
    tree: getTreeContext(params, target, placement),
  })
  refs.get("liveRegion")?.announce(message)
}
