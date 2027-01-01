import { createGuards, createMachine, memo } from "@zag-js/core"
import { AnimationFrame, isFocusOutside } from "@zag-js/dom-query"
import { setElementValue, trackFormControl } from "@zag-js/dom-query/form"
import { createSharedMutationObserver, resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import { trackDrag } from "@zag-js/dom-query/drag"
import { isEqual } from "@zag-js/utils/object"
import { callAll } from "@zag-js/utils/functions"
import { getValuePercent, isValueWithinRange } from "@zag-js/utils/number"
import * as dom from "./slider.dom"
import type { SliderSchema, ValueChangeReason } from "./slider.types"
import {
  assertThumbsFit,
  getClosestIndex,
  getLimits,
  moveThumb,
  requestValue,
  resolveStackedThumb,
  resolveThumbCollision,
  resolveValues,
  selectMovableThumb,
  stepThumb,
  toThumbSize,
} from "./slider.utils"

const { and, not } = createGuards<SliderSchema>()

const thumbDisabledObserver = /* @__PURE__ */ createSharedMutationObserver({
  subtree: true,
  attributeFilter: ["data-disabled"],
})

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
      scale: "linear",
      orientation: "horizontal",
      thumbCollisionBehavior: "none",
      minStepsBetweenThumbs,
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      readOnly: props.readOnly || props.field?.readOnly,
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
      nextValue: null,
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
      send({ type: "DISABLED.CHANGE", src: "script" })
    })
  },

  effects: ["trackFormControlState", "trackThumbSize", "trackThumbDisabled"],

  exit: ["cancelFocusFrame"],

  on: {
    "DISABLED.CHANGE": [
      {
        // Enabled again before the browser moved focus
        guard: and(not("isDisabled"), "isThumbFocused"),
        target: "focus",
        actions: ["syncFocusedIndex", "clearDragState"],
      },
      {
        target: "idle",
        actions: ["clearFocusedIndex", "clearDragState"],
      },
    ],
    "THUMB_DISABLED.CHANGE": {
      guard: "isActiveThumbDisabled",
      target: "idle",
      actions: ["clearFocusedIndex", "clearDragState"],
    },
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
        "THUMB_DISABLED.CHANGE": {
          // Enabled again before the browser moved focus
          guard: "isThumbFocused",
          target: "focus",
          actions: ["syncFocusedIndex"],
        },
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
      },
    },
  },

  implementations: {
    guards: {
      hasIndex: ({ event }) => event.index != null,
      isDisabled: ({ computed }) => computed("isDisabled"),
      isActiveThumbDisabled: ({ context, scope }) =>
        dom.isThumbDisabled(dom.getThumbEl(scope, context.get("focusedIndex"))),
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

      // `disabled` on a thumb is only known from its element
      trackThumbDisabled({ scope, send }) {
        const rootEl = dom.getRootEl(scope)
        if (!rootEl) return
        return thumbDisabledObserver.observe(rootEl, () => {
          send({ type: "THUMB_DISABLED.CHANGE", src: "script" })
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
      invokeOnChangeEnd({ prop, refs, event }) {
        const reason = event.src as ValueChangeReason | undefined
        const value = refs.get("nextValue")
        if (!value || isEqual(value, refs.get("startValue"))) return
        // Deferred so React can render `onValueChange` updates first
        queueMicrotask(() => {
          prop("onValueChangeEnd")?.({ value, reason })
        })
      },
      setStartValue({ refs, context }) {
        refs.set("startValue", context.get("value").slice())
        refs.set("nextValue", null)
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
      setPointerValue(params) {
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

        requestValue(params, result.values)

        // focus after the value is set: the thumb's FOCUS event would replace the current event's `src`
        if (stackedIndex != null) {
          dom.getThumbEl(scope, stackedIndex)?.focus({ preventScroll: true, focusVisible: false })
        }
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
        const { event, prop } = params
        requestValue(params, stepThumb(params, -(event.step ?? prop("step")), event.index))
      },
      incrementThumbAtIndex(params) {
        const { event, prop } = params
        requestValue(params, stepThumb(params, event.step ?? prop("step"), event.index))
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
