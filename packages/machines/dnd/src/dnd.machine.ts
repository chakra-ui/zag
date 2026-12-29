import { inertOutside } from "@zag-js/dom-query/inert"
import { createMachine, type Params } from "@zag-js/core"
import { addDomEvent, AnimationFrame, contains, getElementRect } from "@zag-js/dom-query"
import { disableTextSelection, trackDrag } from "@zag-js/dom-query/drag"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import { createRect, distance as pointDistance, type Rect } from "@zag-js/utils/geometry"
import { nextIndex, prevIndex } from "@zag-js/utils/array"
import type { Point } from "@zag-js/types"
import * as dom from "./dnd.dom"
import type {
  DndSchema,
  DropEntry,
  DropIndicatorDetails,
  DropPlacement,
  IntlTranslations,
  TreeDropContext,
} from "./dnd.types"
import { createAutoScroll } from "@zag-js/dom-query/scroll"
import { closestEdge, closestGrid, midpointPlacement } from "./utils/collision"
import { getMoveTarget } from "./utils/move-target"
import {
  getTreeDrop,
  getTreeGap,
  getTreeSpots,
  getTreeStartSpot,
  isDraggedRow,
  type TreeDrop,
  type TreeGap,
  type TreeRow,
} from "./utils/tree-drop"

type ActionParams = Params<DndSchema>

function describeTree(tree: TreeDropContext | undefined) {
  if (!tree) return ""
  return tree.parent == null ? ", at the top level" : `, in ${tree.parent}, level ${tree.depth}`
}

const defaultTranslations: IntlTranslations = {
  pickup: (source) =>
    `Picked up ${source}. Press Tab to navigate to a drop target, then press Enter to drop, or press Escape to cancel.`,
  dragOver: (_source, target, placement, tree) => {
    if (placement === "on") return `Over ${target}. Press Enter to drop.`
    return `${placement === "before" ? "Before" : "After"} ${target}${describeTree(tree)}. Press Enter to drop.`
  },
  dragOrigin: (source) => `${source} is back where it started.`,
  drop: (source, target, placement, tree) => {
    if (placement === "on") return `Dropped ${source} on ${target}.`
    return `Dropped ${source} ${placement} ${target}${describeTree(tree)}.`
  },
  cancel: (source) => `Cancelled dragging ${source}.`,
  instructions: "Press Enter or Space to start dragging.",
  roleDescription: "draggable",
}

const treeTranslations: Partial<IntlTranslations> = {
  pickup: (source) =>
    `Picked up ${source}. Use the Up and Down arrow keys to move, and Left and Right to change the level. Press Enter to drop, or Escape to cancel.`,
}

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

function getFirstAllowedPlacement(
  source: string,
  target: string,
  placements: DropPlacement[],
  canDrop?: ((source: string, target: string, placement: DropPlacement) => boolean) | null,
): DropPlacement | null {
  if (!canDrop) return placements[0]
  for (const p of placements) {
    if (canDrop(source, target, p)) return p
  }
  return null
}

function isAnyPlacementAllowed(
  source: string,
  target: string,
  placements: DropPlacement[],
  canDrop: (source: string, target: string, placement: DropPlacement) => boolean,
): boolean {
  return placements.some((p) => canDrop(source, target, p))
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

function clearStickyTimer({ refs }: ActionParams) {
  const stickyTimer = refs.get("stickyTimer")
  if (!stickyTimer) return
  clearTimeout(stickyTimer)
  refs.set("stickyTimer", null)
}

/** Off every target: keep the current one for a moment */
function startStickyTimer({ context, prop, refs }: ActionParams) {
  if (!context.get("dropTarget") || refs.get("stickyTimer")) return
  const timer = setTimeout(() => {
    clearDropTarget(context)
    refs.set("stickyTimer", null)
  }, prop("stickyDelay"))
  refs.set("stickyTimer", timer)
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
  const { context, event, prop, refs, scope } = params
  const source = context.get("dragSource")!
  const dragValues = new Set(getDragValues(params))
  const canDrop = prop("canDrop")
  const placements = prop("dropPlacements")
  const hasGaps = placements.some((placement) => placement !== "on")

  const rows = getKeyboardTreeRows(params)
  const spots = getTreeSpots({
    rows,
    dragValues,
    canDropOn: (value) => placements.includes("on") && canDrop?.(source, value, "on") !== false,
  })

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
      setTreeDropOn(params, spot.value)
    } else {
      if (!hasGaps) continue
      const gap = getTreeGap({ rows, hit: spot, dragValues })
      if (!gap || !dropInTreeGap(params, rows, gap, dragValues)) continue
    }

    refs.set("treeSpot", spot)
    dom.focusDropTarget(scope, spot.value)
    return
  }
}

function changeTreeDepth(params: ActionParams) {
  const { event, refs } = params
  const spot = refs.get("treeSpot")
  if (!spot || spot.placement === "on") return

  const rows = getKeyboardTreeRows(params)
  const dragValues = new Set(getDragValues(params))
  const gap = getTreeGap({ rows, hit: spot, dragValues })
  if (!gap) return

  const previous = refs.get("treeDepth")
  const current = Math.max(gap.minDepth, Math.min(previous, gap.maxDepth))
  refs.set("treeDepth", Math.max(gap.minDepth, Math.min(current + event.step, gap.maxDepth)))
  if (!dropInTreeGap(params, rows, gap, dragValues)) refs.set("treeDepth", previous)
}

function dropInTreeGap(params: ActionParams, rows: TreeRow[], gap: TreeGap, dragValues: Set<string>): boolean {
  const { context, prop, refs } = params
  const drop = getTreeDrop({ rows, gap, dragValues, steps: refs.get("treeDepth") - gap.depth })
  if (!drop) {
    clearDropTarget(context)
    return true
  }

  if (prop("canDrop")?.(context.get("dragSource")!, drop.target, drop.placement) === false) return false
  setTreeDrop(params, drop)
  return true
}

function updateTreeDropTarget(params: ActionParams) {
  const { context, event, scope, prop, refs } = params
  const { point } = event
  const source = context.get("dragSource")!
  const dragValues = new Set(getDragValues(params))
  const canDrop = prop("canDrop")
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
  clearStickyTimer(params)

  if (hit.placement === "on") {
    if (!isDraggedRow(rows[index], dragValues) && canDrop?.(source, hit.value, "on") !== false) {
      refs.set("gapAnchor", null)
      setTreeDropOn(params, hit.value)
      return
    }
    hit = { value: hit.value, placement: midpointPlacement(point, entries[index].rect, prop("orientation")) }
  }

  const gap = getTreeGap({ rows, hit, dragValues })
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

  const drop = getTreeDrop({ rows, gap, dragValues, steps })
  if (!drop || canDrop?.(source, drop.target, drop.placement) === false) {
    clearDropTarget(context)
    return
  }

  setTreeDrop(params, drop)
}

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
      announceTimer: null,
      stickyTimer: null,
      dragOverTimer: null,
      activationTimer: null,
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

  exit: ["cancelFocusFrame"],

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

        const timer = setTimeout(() => {
          send({ type: "ACTIVATION.DELAY_MET" })
        }, constraint.delay)

        return () => clearTimeout(timer)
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

      clearDragState({ context, refs }) {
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

        const stickyTimer = refs.get("stickyTimer")
        if (stickyTimer) clearTimeout(stickyTimer)

        const announceTimer = refs.get("announceTimer")
        if (announceTimer) clearTimeout(announceTimer)

        const dragOverTimer = refs.get("dragOverTimer")
        if (dragOverTimer) clearTimeout(dragOverTimer)

        const activationTimer = refs.get("activationTimer")
        if (activationTimer) clearTimeout(activationTimer)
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

          const canDrop = prop("canDrop")
          if (canDrop && !canDrop(source, hit.value, hit.placement)) {
            if (hit.placement !== "on") return
            const entry = entries.find((item) => item.value === hit.value)
            if (!entry) return
            const fallback = midpointPlacement(event.point, entry.rect, prop("orientation"))
            if (!canDrop(source, hit.value, fallback)) return
            hit = { value: hit.value, placement: fallback }
          }

          clearStickyTimer(params)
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
        const canDrop = prop("canDrop")
        const els = dom.getDropTargetEls(scope)
        const values: string[] = []
        for (const el of els) {
          const value = el.dataset.value
          if (!value || el.dataset.disabled) continue
          if (dragValues.has(value)) continue
          if (canDrop && !isAnyPlacementAllowed(source, value, prop("dropPlacements"), canDrop)) continue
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
        const sourceLabel = getLabel(params, source)
        const targetLabel = getLabel(params, target)
        refs
          .get("liveRegion")
          ?.announce(t.drop(sourceLabel, targetLabel, placement, getTreeContext(params, target, placement)))
      },

      moveItem(params) {
        const { event, prop, refs, scope } = params
        const selectedValues = prop("selectedValues")
        const values = selectedValues?.includes(event.value) ? selectedValues : [event.value]
        const order = dom.getDraggableEls(scope).map((el) => el.dataset.value!)

        const moveTarget = getMoveTarget(order, values, { value: event.value, to: event.to })
        if (!moveTarget) return

        const { target, placement } = moveTarget
        if (prop("canDrop")?.(event.value, target, placement) === false) return

        // Moves from a button or menu keep focus there
        const itemEl = dom.getDraggableEl(scope, event.value)
        const hadFocus = contains(itemEl, scope.getActiveElement())

        prop("onDrop")?.({ source: event.value, values, target, placement })

        if (!refs.get("liveRegion")) {
          refs.set("liveRegion", createLiveRegion({ level: "assertive" }))
        }
        const t = getTranslations(params)
        refs.get("liveRegion")?.announce(t.drop(getLabel(params, event.value), getLabel(params, target), placement))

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
        const dragOverTimer = refs.get("dragOverTimer")
        if (dragOverTimer) clearTimeout(dragOverTimer)

        const timer = setTimeout(() => {
          const target = context.get("dropTarget")
          const placement = context.get("dropPlacement")
          if (!target || !placement) return
          prop("onDragOver")?.({
            source: context.get("dragSource")!,
            values: getDragValues(params),
            target,
            placement,
          })
          refs.set("dragOverTimer", null)
        }, prop("dragOverDelay"))
        refs.set("dragOverTimer", timer)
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
        const announceTimer = refs.get("announceTimer")
        if (announceTimer) clearTimeout(announceTimer)

        const timer = setTimeout(() => announceDropTarget(params, false), prop("dragOverDelay"))
        refs.set("announceTimer", timer)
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

      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },
    },
  },
})

function cycleTarget(params: ActionParams, getIndex: typeof nextIndex, grid = false) {
  const { context, refs, prop, scope } = params
  const sequence = refs.get("dropTargetSequence")
  if (sequence.length === 0) return

  const source = context.get("dragSource")!
  const options = grid ? { step: prop("columnCount") ?? 1, loop: false } : undefined
  const index = getIndex(sequence, refs.get("dropTargetIndex"), options)
  const target = sequence[index]

  refs.set("dropTargetIndex", index)
  context.set("dropTarget", target)
  context.set("dropPlacement", getFirstAllowedPlacement(source, target, prop("dropPlacements"), prop("canDrop")))
  dom.focusDropTarget(scope, target)
}

function cyclePlacement({ context, prop }: ActionParams, step: -1 | 1) {
  const placements = prop("dropPlacements")
  const current = context.get("dropPlacement")
  if (!current || placements.length <= 1) return

  const canDrop = prop("canDrop")
  const source = context.get("dragSource")
  const target = context.get("dropTarget")
  let index = placements.indexOf(current)

  for (let i = 0; i < placements.length; i++) {
    index = (index + step + placements.length) % placements.length
    const candidate = placements[index]
    if (!canDrop || !source || !target || canDrop(source, target, candidate)) {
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

  const targetLabel = getLabel(params, target)
  refs
    .get("liveRegion")
    ?.announce(t.dragOver(sourceLabel, targetLabel, placement, getTreeContext(params, target, placement)))
}
