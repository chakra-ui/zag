import { createMachine, memo } from "@zag-js/core"
import { AnimationFrame, isFocusOutside } from "@zag-js/dom-query"
import { setElementValue, trackFormControl } from "@zag-js/dom-query/form"
import { resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import { trackDrag } from "@zag-js/dom-query/drag"
import { isEqual } from "@zag-js/utils/object"
import { callAll } from "@zag-js/utils/functions"
import {
  clampValue,
  getValuePercent,
  getValueRanges,
  isValueWithinRange,
  setValueAtIndex,
  snapValueToStep,
} from "@zag-js/utils/number"
import * as dom from "./slider.dom"
import type { SliderSchema, ValueChangeReason } from "./slider.types"
import {
  constrainValue,
  getClosestIndex,
  getRangeAtIndex,
  normalizeValues,
  resolveStackedThumb,
  resolveThumbCollision,
  selectMovableThumb,
  stepThumb,
  toThumbSize,
} from "./slider.utils"

const normalize = (value: number[], min: number, max: number, step: number, minStepsBetweenThumbs: number) => {
  // Clamp first, so thumbs outside the bounds aren't held there by their neighbors
  const clamped = value.map((v) => clampValue(v, min, max))
  const ranges = getValueRanges(clamped, min, max, minStepsBetweenThumbs * step)
  return ranges.map((range) => {
    const snapValue = snapValueToStep(range.value, range.min, range.max, step)
    const rangeValue = clampValue(snapValue, range.min, range.max)
    if (!isValueWithinRange(rangeValue, min, max)) {
      throw new Error(
        "[zag-js/slider] The configured `min`, `max`, `step` or `minStepsBetweenThumbs` values are invalid",
      )
    }
    return rangeValue
  })
}

export const machine = createMachine<SliderSchema>({
  props({ props }) {
    const min = props.min ?? 0
    const max = props.max ?? 100
    const step = props.step ?? 1
    const defaultValue = props.defaultValue ?? [min]
    const minStepsBetweenThumbs = props.minStepsBetweenThumbs ?? 0
    return {
      dir: "ltr",
      thumbAlignment: "contain",
      origin: "start",
      scale: "linear",
      orientation: "horizontal",
      thumbCollisionBehavior: "none",
      minStepsBetweenThumbs,
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      readOnly: props.readOnly || props.field?.readOnly,
      largeStep: props.largeStep ?? 10 * step,
      defaultValue: normalize(defaultValue, min, max, step, minStepsBetweenThumbs),
      value: props.value ? normalize(props.value, min, max, step, minStepsBetweenThumbs) : undefined,
      max,
      step,
      min,
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable, getContext, getEvent }) {
    return {
      thumbSize: bindable(() => ({
        defaultValue: toThumbSize(prop("thumbSize")),
      })),
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        isEqual,
        hash(a) {
          return a.join(",")
        },
        onChange(value) {
          prop("onValueChange")?.({ value, reason: getEvent().src as ValueChangeReason | undefined })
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
      pointerReason: undefined,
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
      ({ context, prop }) => [context.get("value"), prop("min"), prop("max"), prop("scale")],
      ([value, min, max, scale]) => value.map((value) => 100 * getValuePercent(value, min, max, scale)),
    ),
  },

  watch({ track, action, context, computed, prop, send }) {
    track([() => prop("min"), () => prop("max")], () => {
      send({ type: "BOUNDS.CHANGE", src: "script" })
    })

    track([() => context.hash("value")], () => {
      action(["syncInputElements", "dispatchChangeEvent"])
    })

    track([() => computed("isDisabled")], () => {
      if (computed("isDisabled")) {
        send({ type: "POINTER_CANCEL" })
      }
    })
  },

  effects: ["trackFormControlState", "trackThumbSize"],

  exit: ["cancelFocusFrame"],

  on: {
    "BOUNDS.CHANGE": {
      actions: ["constrainValueToBounds"],
    },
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
          actions: ["setClosestThumbIndex", "setStartValue", "setPointerValue", "focusThumbFromPointer"],
        },
        FOCUS: {
          target: "focus",
          actions: ["setFocusedIndex", "focusActiveThumb"],
        },
        THUMB_POINTER_DOWN: {
          target: "dragging",
          actions: ["setFocusedIndex", "setThumbDragOffset", "setStartValue", "focusThumbFromPointer"],
        },
      },
    },

    focus: {
      on: {
        POINTER_DOWN: {
          target: "dragging",
          actions: ["setClosestThumbIndex", "setStartValue", "setPointerValue", "focusThumbFromPointer"],
        },
        THUMB_POINTER_DOWN: {
          target: "dragging",
          actions: ["setFocusedIndex", "setThumbDragOffset", "setStartValue", "focusThumbFromPointer"],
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
      entry: ["focusThumbFromPointer"],
      effects: ["trackDrag"],
      on: {
        POINTER_UP: {
          target: "focus",
          actions: ["invokeOnChangeEnd", "clearDragState"],
        },
        POINTER_MOVE: {
          actions: ["setPointerValue"],
        },
        POINTER_CANCEL: {
          target: "idle",
          actions: ["clearFocusedIndex", "clearDragState"],
        },
      },
    },
  },

  implementations: {
    guards: {
      hasIndex: ({ event }) => event.index != null,
    },

    effects: {
      trackFormControlState({ context, scope }) {
        return trackFormControl(dom.getRootEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            context.set("value", context.initial("value"))
          },
        })
      },

      trackDrag({ scope, send, event, refs }) {
        return trackDrag(scope.getDoc(), {
          startPoint: event.point,
          pointerId: event.pointerId,
          onMove({ point }) {
            send({ type: "POINTER_MOVE", point, src: "drag" })
          },
          onEnd() {
            send({ type: "POINTER_UP", src: refs.get("pointerReason") })
          },
        })
      },

      trackThumbSize({ context, scope, prop }) {
        if (prop("thumbAlignment") !== "contain" || prop("thumbSize")) return

        const exec = (el: HTMLElement) => {
          const size = { width: el.offsetWidth, height: el.offsetHeight }
          if (isEqual(context.get("thumbSize"), size)) return
          context.set("thumbSize", size)
        }

        const thumbEls = dom.getThumbEls(scope)
        thumbEls.forEach(exec)

        const cleanups = thumbEls.map((el) => resizeObserverBorderBox.observe(el, () => exec(el)))

        return callAll(...cleanups)
      },
    },

    actions: {
      constrainValueToBounds({ context, prop }) {
        const value = context.get("value")
        const min = prop("min")
        const max = prop("max")
        if (value.every((v) => isValueWithinRange(v, min, max))) return
        context.set("value", normalize(value, min, max, prop("step"), prop("minStepsBetweenThumbs")))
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
      invokeOnChangeEnd({ prop, context, refs, event }) {
        const startValue = refs.get("startValue")
        const reason = event.src as ValueChangeReason | undefined
        queueMicrotask(() => {
          const value = context.get("value")
          if (startValue && isEqual(startValue, value)) return
          prop("onValueChangeEnd")?.({ value, reason })
        })
      },
      setStartValue({ refs, context }) {
        refs.set("startValue", context.get("value").slice())
      },
      clearDragState({ refs }) {
        refs.set("thumbDragOffset", null)
        refs.set("pointerReason", undefined)
      },
      setClosestThumbIndex(params) {
        const { context, event } = params

        const pointValue = dom.getPointValue(params, event.point)
        if (pointValue == null) return

        const focusedIndex = getClosestIndex(params, pointValue, dom.getDisabledThumbIndices(params.scope))
        context.set("focusedIndex", focusedIndex)
      },
      setFocusedIndex(params) {
        const { context, event } = params
        const movableIndex = selectMovableThumb(params, event.index, dom.getDisabledThumbIndices(params.scope))
        context.set("focusedIndex", movableIndex)
      },
      clearFocusedIndex({ context }) {
        context.set("focusedIndex", -1)
      },
      setThumbDragOffset(params) {
        const { refs, event } = params
        refs.set("thumbDragOffset", event.offset ?? null)
      },
      setPointerValue(params) {
        queueMicrotask(() => {
          const { context, event, prop, refs, scope } = params
          const pointValue = dom.getPointValue(params, event.point)
          if (pointValue == null) return

          let focusedIndex = context.get("focusedIndex")
          if (focusedIndex < 0) return
          const startValues = refs.get("startValue")
          const disabledIndices = dom.getDisabledThumbIndices(scope)
          refs.set("pointerReason", event.src as ValueChangeReason)

          let stackedIndex: number | undefined
          // Only thumbs stacked when the drag started hand off; a thumb dragged into another stops there
          const notMovedYet = startValues?.[focusedIndex] === context.get("value")[focusedIndex]
          if (prop("thumbCollisionBehavior") === "none" && notMovedYet) {
            const index = resolveStackedThumb(context.get("value"), focusedIndex, pointValue, disabledIndices)
            if (index !== focusedIndex) {
              focusedIndex = index
              stackedIndex = index
              context.set("focusedIndex", index)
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
            disabledIndices,
          )

          if (result.swapped) {
            context.set("focusedIndex", result.index)
          }

          context.set("value", result.values)

          // focus after the value is set: the thumb's FOCUS event would replace the current event's `src`
          if (stackedIndex != null) {
            dom.getThumbEl(scope, stackedIndex)?.focus({ preventScroll: true, focusVisible: false })
          }
        })
      },
      focusActiveThumb({ scope, context, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const thumbEl = dom.getThumbEl(scope, context.get("focusedIndex"))
          thumbEl?.focus({ preventScroll: true })
        })
      },
      // Pointer focus, so no focus ring in browsers that would show one
      focusThumbFromPointer({ scope, context, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const thumbEl = dom.getThumbEl(scope, context.get("focusedIndex"))
          thumbEl?.focus({ preventScroll: true, focusVisible: false })
        })
      },
      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },
      decrementThumbAtIndex(params) {
        const { context, event, prop } = params
        context.set("value", stepThumb(params, -(event.step ?? prop("step")), event.index))
      },
      incrementThumbAtIndex(params) {
        const { context, event, prop } = params
        context.set("value", stepThumb(params, event.step ?? prop("step"), event.index))
      },
      setFocusedThumbToMin(params) {
        const { context } = params
        const index = context.get("focusedIndex")
        const { min } = getRangeAtIndex(params, index)
        context.set("value", (prev) => setValueAtIndex(prev, index, constrainValue(params, min, index)))
      },
      setFocusedThumbToMax(params) {
        const { context } = params
        const index = context.get("focusedIndex")
        const { max } = getRangeAtIndex(params, index)
        context.set("value", (prev) => setValueAtIndex(prev, index, constrainValue(params, max, index)))
      },
      setValueAtIndex(params) {
        const { context, event } = params
        const value = constrainValue(params, event.value, event.index)
        context.set("value", (prev) => setValueAtIndex(prev, event.index, value))
      },
      setValue(params) {
        const { context, event } = params
        const value = normalizeValues(params, event.value)
        context.set("value", value)
      },
    },
  },
})
