import { createGuards, createMachine, memo } from "@zag-js/core"
import {
  AnimationFrame,
  isFocusOutside,
  resizeObserverBorderBox,
  setElementValue,
  trackFormControl,
  trackPointerMove,
} from "@zag-js/dom-query"
import type { Size } from "@zag-js/types"
import { callAll, getValuePercent, isEqual, isValueWithinRange, pick } from "@zag-js/utils"
import * as dom from "./slider.dom"
import type { SliderSchema } from "./slider.types"
import {
  assertThumbsFit,
  decrement,
  getClosestIndex,
  getLimits,
  increment,
  moveThumb,
  requestValue,
  resolveStackedThumb,
  resolveThumbCollision,
  resolveValues,
  selectMovableThumb,
} from "./slider.utils"

const { and, not } = createGuards<SliderSchema>()

const isEqualSize = (a: Size | null, b: Size | null) => {
  return a?.width === b?.width && a?.height === b?.height
}

export const machine = createMachine<SliderSchema>({
  props({ props }) {
    const min = props.min ?? 0
    const max = props.max ?? 100
    const step = props.step ?? 1
    const defaultValue = props.defaultValue ?? [min]
    const minStepsBetweenThumbs = props.minStepsBetweenThumbs ?? 0
    const limits = { min, max, step, gap: step * minStepsBetweenThumbs }
    assertThumbsFit((props.value ?? defaultValue).length, limits)
    return {
      dir: "ltr",
      thumbAlignment: "contain",
      origin: "start",
      orientation: "horizontal",
      thumbCollisionBehavior: "none",
      minStepsBetweenThumbs,
      ...props,
      largeStep: props.largeStep ?? 10 * step,
      defaultValue: resolveValues(defaultValue, limits),
      value: props.value ? resolveValues(props.value, limits) : undefined,
      max,
      step,
      min,
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable, getContext }) {
    return {
      thumbSize: bindable(() => ({
        defaultValue: prop("thumbSize") || null,
      })),
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        isEqual,
        hash(a) {
          return a.join(",")
        },
        onChange(value) {
          prop("onValueChange")?.({ value })
        },
      })),
      focusedIndex: bindable(() => ({
        defaultValue: -1,
        onChange(value) {
          const ctx = getContext()
          prop("onFocusChange")?.({ focusedIndex: value, value: ctx.get("value") })
        },
      })),
      fieldsetDisabled: bindable(() => ({
        defaultValue: false,
      })),
    }
  },

  refs() {
    return {
      thumbDragOffset: null,
      startValue: null,
      nextValue: null,
      focusFrame: AnimationFrame.create(),
    }
  },

  computed: {
    isHorizontal: ({ prop }) => prop("orientation") === "horizontal",
    isVertical: ({ prop }) => prop("orientation") === "vertical",
    isRtl: ({ prop }) => prop("orientation") === "horizontal" && prop("dir") === "rtl",
    isDisabled: ({ context, prop }) => !!prop("disabled") || context.get("fieldsetDisabled"),
    isInteractive: ({ prop, computed }) => !(prop("readOnly") || computed("isDisabled")),
    hasMeasuredThumbSize: ({ context }) => context.get("thumbSize") != null,
    valuePercent: memo(
      ({ context, prop }) => [context.get("value"), prop("min"), prop("max")],
      ([value, min, max]) => value.map((value) => 100 * getValuePercent(value, min, max)),
    ),
  },

  watch({ track, action, context, computed, prop, send }) {
    track([() => prop("min"), () => prop("max")], () => {
      action(["constrainValueToBounds"])
    })

    track([() => context.hash("value")], () => {
      action(["syncInputElements", "dispatchChangeEvent"])
    })

    track([() => computed("isDisabled")], () => {
      send({ type: "DISABLED.CHANGE" })
    })
  },

  exit: ["cancelFocusFrame"],

  effects: ["trackFormControlState", "trackThumbSize"],

  on: {
    "DISABLED.CHANGE": [
      {
        // Enabled again before the browser moved focus
        guard: and(not("isDisabled"), "isThumbFocused"),
        target: "focus",
        actions: ["syncFocusedIndex", "clearThumbDragOffset", "clearStartValue"],
      },
      {
        target: "idle",
        actions: ["clearFocusedIndex", "clearThumbDragOffset", "clearStartValue"],
      },
    ],
    SET_VALUE: [
      {
        guard: "hasIndex",
        actions: ["setStartValue", "setValueAtIndex", "invokeOnChangeEnd"],
      },
      {
        actions: ["setStartValue", "setValue", "invokeOnChangeEnd"],
      },
    ],
    INCREMENT: {
      actions: ["setStartValue", "incrementThumbAtIndex", "invokeOnChangeEnd"],
    },
    DECREMENT: {
      actions: ["setStartValue", "decrementThumbAtIndex", "invokeOnChangeEnd"],
    },
  },

  states: {
    idle: {
      on: {
        POINTER_DOWN: {
          target: "dragging",
          actions: ["setClosestThumbIndex", "setStartValue", "setPointerValue", "focusActiveThumb"],
        },
        FOCUS: {
          target: "focus",
          actions: ["setFocusedIndex"],
        },
        THUMB_POINTER_DOWN: {
          target: "dragging",
          actions: ["setFocusedIndex", "setThumbDragOffset", "setStartValue", "focusActiveThumb"],
        },
      },
    },

    focus: {
      entry: ["focusActiveThumb"],
      on: {
        POINTER_DOWN: {
          target: "dragging",
          actions: ["setClosestThumbIndex", "setStartValue", "setPointerValue", "focusActiveThumb"],
        },
        THUMB_POINTER_DOWN: {
          target: "dragging",
          actions: ["setFocusedIndex", "setThumbDragOffset", "setStartValue", "focusActiveThumb"],
        },
        ARROW_DEC: {
          actions: ["setStartValue", "decrementThumbAtIndex", "invokeOnChangeEnd"],
        },
        ARROW_INC: {
          actions: ["setStartValue", "incrementThumbAtIndex", "invokeOnChangeEnd"],
        },
        HOME: {
          actions: ["setStartValue", "setFocusedThumbToMin", "invokeOnChangeEnd"],
        },
        END: {
          actions: ["setStartValue", "setFocusedThumbToMax", "invokeOnChangeEnd"],
        },
        BLUR: {
          target: "idle",
          actions: ["clearFocusedIndex"],
        },
      },
    },

    dragging: {
      entry: ["focusActiveThumb"],
      effects: ["trackPointerMove"],
      on: {
        POINTER_UP: {
          target: "focus",
          actions: ["invokeOnChangeEnd", "clearThumbDragOffset", "clearStartValue"],
        },
        POINTER_MOVE: {
          actions: ["setPointerValue"],
        },
      },
    },
  },

  implementations: {
    guards: {
      hasIndex: ({ event }) => event.index != null,
      isDisabled: ({ computed }) => computed("isDisabled"),
      isThumbFocused: ({ scope }) => dom.getFocusedThumbIndex(scope) !== -1,
    },

    effects: {
      trackFormControlState({ context, refs, scope }) {
        return trackFormControl(dom.getRootEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            requestValue({ context, refs }, context.initial("value"))
          },
        })
      },

      trackPointerMove({ scope, send }) {
        return trackPointerMove(scope.getDoc(), {
          onPointerMove(info) {
            send({ type: "POINTER_MOVE", point: info.point })
          },
          onPointerUp() {
            send({ type: "POINTER_UP" })
          },
        })
      },

      trackThumbSize({ context, scope, prop }) {
        if (prop("thumbAlignment") !== "contain" || prop("thumbSize")) return

        const exec = (el: HTMLElement) => {
          const rect = dom.getOffsetRect(el)
          const size = pick(rect, ["width", "height"])
          if (isEqualSize(context.get("thumbSize"), size)) return
          context.set("thumbSize", size)
        }

        const thumbEls = dom.getThumbEls(scope)
        thumbEls.forEach(exec)

        const cleanups = thumbEls.map((el) => resizeObserverBorderBox.observe(el, () => exec(el)))

        return callAll(...cleanups)
      },
    },

    actions: {
      constrainValueToBounds({ context, prop, refs }) {
        const value = context.get("value")
        const min = prop("min")
        const max = prop("max")
        if (value.every((v) => isValueWithinRange(v, min, max))) return
        requestValue({ context, refs }, resolveValues(value, getLimits(prop)))
      },
      dispatchChangeEvent({ context, scope }) {
        dom.dispatchChangeEvent(scope, context.get("value"))
      },
      syncInputElements({ context, scope }) {
        context.get("value").forEach((value, index) => {
          const inputEl = dom.getHiddenInputEl(scope, index)
          setElementValue(inputEl, value.toString())
        })
      },
      invokeOnChangeEnd({ prop, refs }) {
        const value = refs.get("nextValue")
        if (!value || isEqual(value, refs.get("startValue"))) return
        // Deferred so React can render `onValueChange` updates first
        queueMicrotask(() => {
          prop("onValueChangeEnd")?.({ value })
        })
      },
      setClosestThumbIndex(params) {
        const { context, event } = params

        const pointValue = dom.getPointValue(params, event.point)
        if (pointValue == null) return

        const focusedIndex = getClosestIndex(params, pointValue)
        context.set("focusedIndex", focusedIndex)
      },
      setFocusedIndex(params) {
        const { context, event } = params
        const movableIndex = selectMovableThumb(params, event.index)
        context.set("focusedIndex", movableIndex)
      },
      syncFocusedIndex({ context, scope }) {
        context.set("focusedIndex", dom.getFocusedThumbIndex(scope))
      },
      clearFocusedIndex({ context }) {
        context.set("focusedIndex", -1)
      },
      setThumbDragOffset(params) {
        const { refs, event } = params
        refs.set("thumbDragOffset", event.offset ?? null)
      },
      clearThumbDragOffset({ refs }) {
        refs.set("thumbDragOffset", null)
      },
      setStartValue({ refs, context }) {
        refs.set("startValue", context.get("value").slice())
        refs.set("nextValue", null)
      },
      clearStartValue({ refs }) {
        refs.set("startValue", null)
        refs.set("nextValue", null)
      },
      setPointerValue(params) {
        const { context, event, prop, refs } = params
        const pointValue = dom.getPointValue(params, event.point)
        if (pointValue == null) return

        let focusedIndex = context.get("focusedIndex")
        const startValues = refs.get("startValue")

        // Only thumbs stacked when the drag started hand off; a thumb dragged into another stops there
        const notMovedYet = startValues?.[focusedIndex] === context.get("value")[focusedIndex]
        if (prop("thumbCollisionBehavior") === "none" && notMovedYet) {
          const index = resolveStackedThumb(context.get("value"), focusedIndex, pointValue)
          if (index !== focusedIndex) {
            focusedIndex = index
            context.set("focusedIndex", index)
            dom.getThumbEl(params.scope, index)?.focus({ preventScroll: true, focusVisible: false })
          }
        }

        const result = resolveThumbCollision(
          prop("thumbCollisionBehavior"),
          focusedIndex,
          pointValue,
          context.get("value"),
          prop("min"),
          prop("max"),
          prop("step"),
          prop("minStepsBetweenThumbs"),
          startValues?.[focusedIndex],
        )

        if (result.swapped) {
          context.set("focusedIndex", result.index)
        }

        requestValue(params, result.values)
      },
      focusActiveThumb({ scope, context, refs }) {
        const focusedEl = scope.getActiveElement()
        const rootEl = dom.getRootEl(scope)
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, [rootEl])) return
          const thumbEl = dom.getThumbEl(scope, context.get("focusedIndex"))
          thumbEl?.focus({ preventScroll: true, focusVisible: false })
        })
      },
      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },
      decrementThumbAtIndex(params) {
        const { event } = params
        requestValue(params, decrement(params, event.index, event.step))
      },
      incrementThumbAtIndex(params) {
        const { event } = params
        requestValue(params, increment(params, event.index, event.step))
      },
      setFocusedThumbToMin({ context, prop, refs }) {
        const value = moveThumb(context.get("value"), context.get("focusedIndex"), prop("min"), getLimits(prop))
        requestValue({ context, refs }, value)
      },
      setFocusedThumbToMax({ context, prop, refs }) {
        const value = moveThumb(context.get("value"), context.get("focusedIndex"), prop("max"), getLimits(prop))
        requestValue({ context, refs }, value)
      },
      setValueAtIndex({ context, event, prop, refs }) {
        requestValue({ context, refs }, moveThumb(context.get("value"), event.index, event.value, getLimits(prop)))
      },
      setValue({ context, event, prop, refs }) {
        requestValue({ context, refs }, resolveValues(event.value, getLimits(prop)))
      },
    },
  },
})
