import { setup, type Params } from "@zag-js/core"
import { addDomEvent, AnimationFrame, prefersReducedMotion, raf } from "@zag-js/dom-query"
import { suppressNextClick, trackDrag } from "@zag-js/dom-query/drag"
import { trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import { setElementValue, trackFormControl } from "@zag-js/dom-query/form"
import { trackRenderedParts } from "@zag-js/dom-query/observe"
import { trackScrollEnd } from "@zag-js/dom-query/scroll"
import { callAll } from "@zag-js/utils/functions"
import { createTypeahead } from "@zag-js/utils/search"
import { collection as createCollection } from "./scroll-picker.collection"
import * as dom from "./scroll-picker.dom"
import type { ValueChangeReason, ScrollPickerSchema } from "./scroll-picker.types"
import { getBoundaryRow, getNearestEnabledRow, stepRow } from "./utils/rows"
import { getFlingDistance } from "./utils/fling"
import { isVerticalWheel } from "./utils/wheel"

// No scroll for this long ends a settle, even short of its target
const SETTLE_REST_DELAY = 120

const { createMachine } = setup<ScrollPickerSchema>()

export const machine = createMachine({
  props({ props }) {
    const collection = props.collection ?? createCollection.empty()
    return {
      dir: "ltr",
      itemHeight: 36,
      visibleCount: 5,
      ...props,
      collection,
      defaultValue: props.defaultValue ?? collection.getEnabledValues()[0] ?? null,
    }
  },

  context({ prop, bindable, getRefs }) {
    return {
      value: bindable<string | null>(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value) {
          const reason = getRefs().get("valueReason")
          prop("onValueChange")?.({ value, item: prop("collection").find(value), reason })
        },
      })),
      focused: bindable(() => ({ defaultValue: false })),
      focusVisible: bindable(() => ({ defaultValue: false })),
      fieldsetDisabled: bindable(() => ({ defaultValue: false })),
      rendered: bindable<{ label: boolean }>(() => ({
        defaultValue: { label: true },
      })),
    }
  },

  refs() {
    return {
      dragStart: null,
      targetRow: null,
      valueReason: undefined,
      typeahead: createTypeahead(),
      returnFrame: AnimationFrame.create(),
    }
  },

  computed: {
    disabled: ({ prop, context }) => !!prop("disabled") || context.get("fieldsetDisabled"),
    interactive: ({ prop, computed }) => !computed("disabled") && !prop("readOnly") && prop("collection").size > 0,
  },

  initialState() {
    return "idle"
  },

  exit: ["cancelReturn"],

  effects: ["trackScroll", "trackFormControlState", "trackFocusVisible", "trackRenderedElements"],

  watch({ track, action, context, prop }) {
    track([() => context.get("value")], () => {
      action(["syncInputElement", "dispatchChangeEvent", "followValue"])
    })
    track([() => prop("collection").toString()], () => {
      action(["syncValueFromCollection"])
    })
    track([() => prop("itemHeight")], () => {
      action(["syncScrollPosition"])
    })
  },

  on: {
    "VIEWPORT.FOCUS": {
      actions: ["setFocused"],
    },
    "VIEWPORT.BLUR": {
      actions: ["clearFocused"],
    },
    STEP: {
      guard: "isInteractive",
      actions: ["setFocusVisible", "moveByStep"],
    },
    BOUNDARY: {
      guard: "isInteractive",
      actions: ["setFocusVisible", "moveToBoundary"],
    },
    TYPEAHEAD: {
      guard: "isInteractive",
      actions: ["setFocusVisible", "moveToTypeaheadMatch"],
    },
    "VIEWPORT.POINTER_DOWN": {
      guard: "isInteractive",
      target: "dragging",
      actions: ["clearTargetRow", "setDragStart", "clearFocusVisible", "focusViewport"],
    },
    "ITEM.CLICK": {
      guard: "isInteractive",
      actions: ["moveToClickedItem"],
    },
    "VALUE.SET": {
      actions: ["setValue"],
    },
    "SETTLE.START": {
      target: "settling",
      reenter: true,
    },
    "SCROLL.END": [
      {
        guard: "isCenterDisabled",
        actions: ["moveToNearestEnabled"],
      },
      {
        target: "idle",
        actions: ["commitCenterItem", "clearTargetRow", "returnToValue"],
      },
    ],
  },

  states: {
    idle: {
      exit: ["cancelReturn"],
      on: {
        SCROLL: {
          target: "scrolling",
        },
      },
    },
    scrolling: {},
    dragging: {
      effects: ["trackDrag"],
      on: {
        "DRAG.MOVE": {
          actions: ["setDragScroll"],
        },
        "DRAG.END": {
          target: "idle",
          actions: ["flingToRow"],
        },
        // Pausing mid-drag isn't the end of the scroll
        "SCROLL.END": {},
      },
    },
    // The value is set before the scroll starts, so the settle only has to arrive
    settling: {
      effects: ["trackSettleRest", "trackSettleInterrupt"],
      on: {
        // An end short of the target is from a scroll this one replaced
        "SCROLL.END": {
          guard: "isAtTarget",
          target: "idle",
          actions: ["clearTargetRow", "returnToValue"],
        },
        "SETTLE.REST": {
          target: "idle",
          actions: ["landOnTarget", "clearTargetRow", "returnToValue"],
        },
        // The user's own scroll, if any, starts from idle like any other
        "SETTLE.INTERRUPT": {
          target: "idle",
          actions: ["clearTargetRow"],
        },
      },
    },
  },

  implementations: {
    guards: {
      isInteractive: ({ computed }) => computed("interactive"),
      isAtTarget(params) {
        const viewportEl = dom.getViewportEl(params.scope)
        const top = getTargetTop(params)
        return !!viewportEl && top != null && Math.abs(viewportEl.scrollTop - top) < 1
      },
      isCenterDisabled({ prop, scope }) {
        const collection = prop("collection")
        if (collection.getEnabledValues().length === 0) return false
        return collection.getItemDisabled(collection.at(getCenterRow(scope, prop)))
      },
    },

    effects: {
      trackScroll({ scope, prop, context, state, send }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        jumpToValue({ scope, prop, context })

        // A viewport that mounts hidden can't scroll, so it jumps to the value once it shows
        let sized = viewportEl.clientHeight > 0
        function syncSize() {
          if (sized || viewportEl!.clientHeight === 0) return
          sized = true
          jumpToValue({ scope, prop, context })
        }

        function onScroll() {
          // The scroll a hidden viewport gets as it lays out isn't the user's
          if (!sized) return syncSize()
          if (!state.matches("idle")) return
          send({ type: "SCROLL" })
        }

        const win = scope.getWin()
        const resizeObserver = win.ResizeObserver ? new win.ResizeObserver(syncSize) : undefined
        resizeObserver?.observe(viewportEl)

        return callAll(
          addDomEvent(viewportEl, "scroll", onScroll, { passive: true }),
          trackScrollEnd(viewportEl, () => send({ type: "SCROLL.END" })),
          () => resizeObserver?.disconnect(),
        )
      },

      // Ends a settle the browser dropped or that can't reach its target, once scrolling goes quiet
      trackSettleRest({ scope, send }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return
        const win = scope.getWin()
        let timer: number | undefined

        function wait() {
          win.clearTimeout(timer)
          timer = win.setTimeout(() => send({ type: "SETTLE.REST" }), SETTLE_REST_DELAY)
        }

        wait()
        const cleanup = addDomEvent(viewportEl, "scroll", wait, { passive: true })
        return () => {
          cleanup()
          win.clearTimeout(timer)
        }
      },

      // The user takes over: a wheel down the list, a touch, or a press other than a mouse drag (that starts a drag)
      trackSettleInterrupt({ scope, send }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return
        const interrupt = () => send({ type: "SETTLE.INTERRUPT" })
        return callAll(
          addDomEvent(
            viewportEl,
            "wheel",
            (event) => {
              if (isVerticalWheel(event)) interrupt()
            },
            { passive: true },
          ),
          addDomEvent(viewportEl, "pointerdown", (event) => {
            if (event.pointerType === "mouse" && event.button === 0) return
            interrupt()
          }),
        )
      },

      trackFormControlState({ context, scope, send }) {
        return trackFormControl(dom.getHiddenInputEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            send({ type: "VALUE.SET", value: context.initial("value"), src: "form-reset" })
          },
        })
      },

      // Reads the press from refs: focusing the viewport can replace the event before this runs
      trackDrag({ refs, scope, send }) {
        const start = refs.get("dragStart")
        if (!start) return
        return trackDrag(scope.getDoc(), {
          startPoint: start.point,
          pointerId: start.pointerId,
          onMove({ offset }) {
            send({ type: "DRAG.MOVE", offset })
          },
          onEnd({ moved, velocity }) {
            if (moved) suppressNextClick(scope.getDoc())
            send({ type: "DRAG.END", moved, velocity })
          },
        })
      },

      trackFocusVisible({ scope }) {
        return trackFocusVisible({ root: scope.getRootNode?.() })
      },

      trackRenderedElements({ context, scope }) {
        return trackRenderedParts({
          getContainerEl: () => dom.getRootEl(scope),
          getRootNode: () => scope.getRootNode(),
          parts: { label: () => dom.getLabelEl(scope) },
          onChange: (rendered) => context.set("rendered", rendered),
        })
      },
    },

    actions: {
      setFocused({ context, event }) {
        context.set("focused", true)
        context.set("focusVisible", !!event.focusVisible)
      },
      clearFocused({ context, refs }) {
        context.set("focused", false)
        context.set("focusVisible", false)
        refs.get("typeahead").reset()
      },

      setFocusVisible({ context }) {
        context.set("focusVisible", true)
      },
      clearFocusVisible({ context }) {
        context.set("focusVisible", false)
      },

      setDragStart({ event, refs, scope }) {
        refs.set("dragStart", {
          point: event.point,
          pointerId: event.pointerId,
          scrollTop: dom.getViewportEl(scope)?.scrollTop ?? 0,
        })
      },
      focusViewport({ scope }) {
        dom.getViewportEl(scope)?.focus({ preventScroll: true, focusVisible: false })
      },
      setDragScroll({ event, refs, scope }) {
        const viewportEl = dom.getViewportEl(scope)
        const start = refs.get("dragStart")
        if (!viewportEl || !start) return
        viewportEl.scrollTop = start.scrollTop - event.offset.y
      },
      flingToRow(params) {
        const { event, prop, scope } = params
        if (!event.moved) return

        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        const collection = prop("collection")
        const itemHeight = prop("itemHeight")
        const position = viewportEl.scrollTop / itemHeight + getFlingDistance(event.velocity.y, itemHeight)

        moveToRow(params, getNearestEnabledRow(collection, position), "drag")
      },

      moveByStep(params) {
        const { event, prop } = params
        // Restarting a smooth scroll per repeat falls behind the value
        const behavior = event.repeat ? "instant" : "smooth"
        moveToRow(params, stepRow(prop("collection"), getFromRow(params), event.step), "keyboard", behavior)
      },
      moveToBoundary(params) {
        const { event, prop } = params
        moveToRow(params, getBoundaryRow(prop("collection"), event.boundary), "keyboard")
      },
      moveToTypeaheadMatch(params) {
        const { event, prop, refs, context } = params
        const query = refs.get("typeahead").type(event.key)
        const value = prop("collection").findByText(query, { activeValue: context.get("value") })
        if (value == null) return
        moveToRow(params, prop("collection").indexOf(value), "typeahead")
      },
      moveToClickedItem(params) {
        const { event, prop } = params
        const collection = prop("collection")
        if (collection.getItemDisabled(collection.at(event.index))) return
        moveToRow(params, event.index, "item-click")
      },
      moveToNearestEnabled(params) {
        const { prop, scope } = params
        moveToRow(params, getNearestEnabledRow(prop("collection"), getCenterPosition(scope, prop)), "scroll")
      },

      setValue(params) {
        const { event } = params
        setValue(params, event.value, (event.src ?? "script") as ValueChangeReason)
      },

      // Scrolls to a value set from outside, unless the picker is already there or heading there
      followValue(params) {
        const { context, prop } = params
        const collection = prop("collection")
        const value = context.get("value")

        if (collection.getItemValue(collection.at(getFromRow(params))) === value) return

        const row = collection.indexOf(value)
        if (row === -1) return

        scrollToRow(params, row)
      },

      // A controlled value can refuse the pick, so scroll back to the one the owner kept
      returnToValue({ action, refs }) {
        refs.get("returnFrame").request(() => action(["followValue"]))
      },
      cancelReturn({ refs }) {
        refs.get("returnFrame").cancel()
      },

      commitCenterItem(params) {
        const { prop, scope } = params
        const collection = prop("collection")
        const value = collection.getItemValue(collection.at(getCenterRow(scope, prop)))
        if (value == null) return
        setValue(params, value, "scroll")
      },
      // Waits a frame for the rows to render at their new height
      syncScrollPosition({ context, prop, scope }) {
        return raf(() => jumpToValue({ scope, prop, context }))
      },
      // Jumps the rest of the way when the smooth scroll stopped short
      landOnTarget(params) {
        const viewportEl = dom.getViewportEl(params.scope)
        const top = getTargetTop(params)
        if (!viewportEl || top == null) return
        if (Math.abs(viewportEl.scrollTop - top) >= 1) viewportEl.scrollTop = top
      },
      clearTargetRow({ refs }) {
        refs.set("targetRow", null)
      },

      syncValueFromCollection(params) {
        const { context, prop } = params
        const collection = prop("collection")
        const item = collection.find(context.get("value"))
        if (item && !collection.getItemDisabled(item)) return
        setValue(params, collection.getEnabledValues()[0] ?? null, undefined)
      },
      syncInputElement({ context, scope }) {
        setElementValue(dom.getHiddenInputEl(scope), context.get("value") ?? "")
      },
      dispatchChangeEvent({ context, scope }) {
        dom.dispatchChangeEvent(scope, context.get("value"))
      },
    },
  },
})

type Ctx = Params<ScrollPickerSchema>

/** The scroll position in rows: fractional between two rows */
function getCenterPosition(scope: Ctx["scope"], prop: Ctx["prop"]) {
  const viewportEl = dom.getViewportEl(scope)
  if (!viewportEl) return 0
  return viewportEl.scrollTop / prop("itemHeight")
}

function getCenterRow(scope: Ctx["scope"], prop: Ctx["prop"]) {
  return Math.round(getCenterPosition(scope, prop))
}

/** The scroll offset that centers a row, kept within what the viewport can scroll */
function getRowTop(viewportEl: HTMLElement, row: number, itemHeight: number) {
  const top = row * itemHeight
  const maxTop = viewportEl.scrollHeight - viewportEl.clientHeight
  return maxTop > 0 ? Math.min(top, maxTop) : top
}

function getTargetTop({ refs, scope, prop }: Pick<Ctx, "refs" | "scope" | "prop">) {
  const row = refs.get("targetRow")
  const viewportEl = dom.getViewportEl(scope)
  if (row == null || !viewportEl) return null
  return getRowTop(viewportEl, row, prop("itemHeight"))
}

/** Jumps, without animating, to the value's row */
function jumpToValue({ scope, prop, context }: Pick<Ctx, "scope" | "prop" | "context">) {
  const viewportEl = dom.getViewportEl(scope)
  if (!viewportEl) return

  const row = prop("collection").indexOf(context.get("value"))
  if (row === -1) return

  viewportEl.scrollTop = row * prop("itemHeight")
}

function getFromRow({ refs, scope, prop }: Ctx) {
  return refs.get("targetRow") ?? getCenterRow(scope, prop)
}

function setValue(
  { context, refs }: Pick<Ctx, "context" | "refs">,
  value: string | null,
  reason: ValueChangeReason | undefined,
) {
  refs.set("valueReason", reason)
  context.set("value", value)
  refs.set("valueReason", undefined)
}

function moveToRow(params: Ctx, row: number, reason: ValueChangeReason, behavior: ScrollBehavior = "smooth") {
  const { prop } = params
  if (row < 0) return
  const collection = prop("collection")
  const value = collection.getItemValue(collection.at(row))
  if (value == null) return
  scrollToRow(params, row, behavior)
  setValue(params, value, reason)
}

function scrollToRow({ prop, refs, scope, send }: Ctx, row: number, behavior: ScrollBehavior = "smooth") {
  const viewportEl = dom.getViewportEl(scope)
  if (!viewportEl) return

  const top = getRowTop(viewportEl, row, prop("itemHeight"))
  if (Math.abs(viewportEl.scrollTop - top) < 1) return

  const reduceMotion = prefersReducedMotion(scope.getWin())
  refs.set("targetRow", row)
  send({ type: "SETTLE.START" })
  viewportEl.scrollTo({ top, behavior: reduceMotion ? "instant" : behavior })
}
