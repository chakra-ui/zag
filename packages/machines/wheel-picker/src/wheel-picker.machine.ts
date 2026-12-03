import { setup, type Params } from "@zag-js/core"
import { addDomEvent, raf } from "@zag-js/dom-query"
import { suppressNextClick, trackDrag } from "@zag-js/dom-query/drag"
import { trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import { setElementValue, trackFormControl } from "@zag-js/dom-query/form"
import { trackRenderedParts } from "@zag-js/dom-query/observe"
import { trackScrollEnd } from "@zag-js/dom-query/scroll"
import { callAll } from "@zag-js/utils/functions"
import { createTypeahead } from "@zag-js/utils/search"
import { collection as createCollection } from "./wheel-picker.collection"
import * as dom from "./wheel-picker.dom"
import type { ValueChangeReason, WheelPickerSchema } from "./wheel-picker.types"
import {
  getBoundaryRow,
  getNearestEnabledRow,
  getRowCount,
  getRowItem,
  getRowOf,
  shouldRecenter,
  stepRow,
  type RowOptions,
} from "./utils/rows"
import { getFlingDistance } from "./utils/fling"

const { createMachine } = setup<WheelPickerSchema>()

export const machine = createMachine({
  props({ props }) {
    const collection = props.collection ?? createCollection.empty()
    return {
      dir: "ltr",
      loop: false,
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
      dragStartScrollTop: 0,
      targetRow: null,
      valueReason: undefined,
      typeahead: createTypeahead(),
    }
  },

  computed: {
    disabled: ({ prop, context }) => !!prop("disabled") || context.get("fieldsetDisabled"),
    interactive: ({ prop, computed }) => !computed("disabled") && !prop("readOnly") && prop("collection").size > 0,
  },

  initialState() {
    return "idle"
  },

  effects: ["trackScroll", "trackFormControlState", "trackFocusVisible", "trackRenderedElements"],

  watch({ track, action, context, prop }) {
    track([() => context.get("value")], () => {
      action(["syncInputElement", "dispatchChangeEvent", "followValue"])
    })
    track([() => prop("collection").toString()], () => {
      action(["syncValueFromCollection"])
    })
    track([() => prop("loop"), () => prop("itemHeight")], () => {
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
      actions: ["setDragStart", "clearFocusVisible", "focusViewport"],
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
    },
    "SCROLL.END": [
      {
        guard: "isCenterDisabled",
        actions: ["moveToNearestEnabled"],
      },
      {
        target: "idle",
        actions: ["commitCenterItem", "recenterLoop", "clearTargetRow"],
      },
    ],
  },

  states: {
    idle: {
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
    settling: {},
  },

  implementations: {
    guards: {
      isInteractive: ({ computed }) => computed("interactive"),
      isCenterDisabled({ prop, scope }) {
        const collection = prop("collection")
        if (collection.getEnabledValues().length === 0) return false
        const item = getRowItem(getRowOptions(prop), getCenterRow(scope, prop))
        return collection.getItemDisabled(item)
      },
    },

    effects: {
      trackScroll({ scope, prop, context, state, send }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        jumpToValue({ scope, prop, context })

        function onScroll() {
          if (!state.matches("idle")) return
          send({ type: "SCROLL" })
        }

        return callAll(
          addDomEvent(viewportEl, "scroll", onScroll, { passive: true }),
          trackScrollEnd(viewportEl, () => send({ type: "SCROLL.END" })),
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

      trackDrag({ event, scope, send }) {
        return trackDrag(scope.getDoc(), {
          startPoint: event.point,
          pointerId: event.pointerId,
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

      setDragStart({ refs, scope }) {
        refs.set("dragStartScrollTop", dom.getViewportEl(scope)?.scrollTop ?? 0)
      },
      focusViewport({ scope }) {
        dom.getViewportEl(scope)?.focus({ preventScroll: true })
      },
      setDragScroll({ event, refs, scope }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return
        viewportEl.scrollTop = refs.get("dragStartScrollTop") - event.offset.y
      },
      flingToRow(params) {
        const { event, prop, scope } = params
        if (!event.moved) return

        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        const options = getRowOptions(prop)
        const itemHeight = prop("itemHeight")
        const position = viewportEl.scrollTop / itemHeight + getFlingDistance(event.velocity.y, itemHeight)
        const lastRow = getRowCount(options) - 1
        const row = Math.max(0, Math.min(lastRow, Math.round(position)))

        moveToRow(params, getNearestEnabledRow(options, row), "drag")
      },

      moveByStep(params) {
        const { event, prop } = params
        // Restarting a smooth scroll per repeat falls behind the value
        const behavior = event.repeat ? "instant" : "smooth"
        moveToRow(params, stepRow(getRowOptions(prop), getFromRow(params), event.step), "keyboard", behavior)
      },
      moveToBoundary(params) {
        const { event, prop } = params
        moveToRow(params, getBoundaryRow(getRowOptions(prop), getFromRow(params), event.boundary), "keyboard")
      },
      moveToTypeaheadMatch(params) {
        const { event, prop, refs, context } = params
        const query = refs.get("typeahead").type(event.key)
        const value = prop("collection").findByText(query, { activeValue: context.get("value") })
        if (value == null) return
        moveToRow(params, getRowOf(getRowOptions(prop), value, getFromRow(params)), "typeahead")
      },
      moveToClickedItem(params) {
        const { event, prop } = params
        if (prop("collection").getItemDisabled(getRowItem(getRowOptions(prop), event.index))) return
        moveToRow(params, event.index, "item-click")
      },
      moveToNearestEnabled(params) {
        const { prop, scope } = params
        moveToRow(params, getNearestEnabledRow(getRowOptions(prop), getCenterRow(scope, prop)), "scroll")
      },

      setValue(params) {
        const { event } = params
        setValue(params, event.value, (event.src ?? "script") as ValueChangeReason)
      },

      // Scrolls to a value set from outside, unless the wheel is already there or heading there
      followValue(params) {
        const { context, prop, scope } = params
        const value = context.get("value")

        const item = getRowItem(getRowOptions(prop), getFromRow(params))
        if (prop("collection").getItemValue(item) === value) return

        const row = getRowOf(getRowOptions(prop), value, getCenterRow(scope, prop))
        if (row === -1) return

        scrollToRow(params, row)
      },

      commitCenterItem(params) {
        const { prop, scope } = params
        const item = getRowItem(getRowOptions(prop), getCenterRow(scope, prop))
        const value = prop("collection").getItemValue(item)
        if (value == null) return
        setValue(params, value, "scroll")
      },
      // Copies look identical, so the jump is invisible
      recenterLoop({ context, prop, scope }) {
        if (!shouldRecenter(getRowOptions(prop), getCenterRow(scope, prop))) return
        jumpToValue({ scope, prop, context })
      },
      // Waits a frame for the rows to render at their new count or height
      syncScrollPosition({ context, prop, scope }) {
        return raf(() => jumpToValue({ scope, prop, context }))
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

type Ctx = Params<WheelPickerSchema>

function getRowOptions(prop: Ctx["prop"]): RowOptions {
  return { collection: prop("collection"), loop: prop("loop") }
}

function getCenterRow(scope: Ctx["scope"], prop: Ctx["prop"]) {
  const viewportEl = dom.getViewportEl(scope)
  if (!viewportEl) return 0
  return Math.round(viewportEl.scrollTop / prop("itemHeight"))
}

/** Jumps, without animating, to the value's row in the middle copy */
function jumpToValue({ scope, prop, context }: Pick<Ctx, "scope" | "prop" | "context">) {
  const viewportEl = dom.getViewportEl(scope)
  if (!viewportEl) return

  const row = getRowOf(getRowOptions(prop), context.get("value"))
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
  const value = prop("collection").getItemValue(getRowItem(getRowOptions(prop), row))
  if (value == null) return
  scrollToRow(params, row, behavior)
  setValue(params, value, reason)
}

function scrollToRow({ prop, refs, scope, send }: Ctx, row: number, behavior: ScrollBehavior = "smooth") {
  const viewportEl = dom.getViewportEl(scope)
  if (!viewportEl) return

  const top = row * prop("itemHeight")
  if (Math.round(viewportEl.scrollTop) === top) return

  const reduceMotion = scope.getWin().matchMedia?.("(prefers-reduced-motion: reduce)").matches
  refs.set("targetRow", row)
  send({ type: "SETTLE.START" })
  viewportEl.scrollTo({ top, behavior: reduceMotion ? "instant" : behavior })
}
