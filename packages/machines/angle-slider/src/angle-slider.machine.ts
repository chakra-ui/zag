import { AnimationFrame, isFocusOutside } from "@zag-js/dom-query"
import { dispatchInputValueEvent, trackFormControl } from "@zag-js/dom-query/form"
import { trackDrag } from "@zag-js/dom-query/drag"
import { createMachine, type Params } from "@zag-js/core"
import { getLastAngle, moveAngle, snapAngleToStep } from "@zag-js/utils/geometry"
import * as dom from "./angle-slider.dom"
import type { AngleSliderSchema, ValueChangeReason } from "./angle-slider.types"
import { getAngle } from "./angle-slider.utils"

export const machine = createMachine<AngleSliderSchema>({
  props({ props }) {
    const step = props.step ?? 1
    return {
      ...props,
      step,
      defaultValue: snapAngleToStep(props.defaultValue ?? 0, step),
      value: props.value != null ? snapAngleToStep(props.value, step) : undefined,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      readOnly: props.readOnly || props.field?.readOnly,
    }
  },

  context({ prop, bindable, getEvent }) {
    return {
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value) {
          const reason = getEvent().src as ValueChangeReason | undefined
          prop("onValueChange")?.({ value, valueAsDegree: `${value}deg`, reason })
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
      pointerReason: undefined,
      nextValue: null,
      focusFrame: AnimationFrame.create(),
    }
  },

  computed: {
    disabled: ({ context, prop }) => !!prop("disabled") || context.get("fieldsetDisabled"),
    interactive: ({ computed, prop }) => !(computed("disabled") || prop("readOnly")),
    valueAsDegree: ({ context }) => `${context.get("value")}deg`,
  },

  watch({ track, context, computed, action, send }) {
    track([() => context.get("value")], () => {
      action(["syncInputElement"])
    })

    track([() => computed("disabled")], () => {
      if (computed("disabled")) {
        send({ type: "DRAG.CANCEL" })
      }
    })
  },

  initialState() {
    return "idle"
  },

  effects: ["trackFormControlState"],

  exit: ["cancelFocusFrame"],

  on: {
    "VALUE.SET": {
      actions: ["setValue"],
    },
  },

  states: {
    idle: {
      on: {
        "CONTROL.POINTER_DOWN": {
          target: "dragging",
          actions: ["setThumbDragOffset", "setPointerReason", "setPointerValue", "focusThumb"],
        },
        "THUMB.FOCUS": {
          target: "focused",
        },
      },
    },

    focused: {
      on: {
        "CONTROL.POINTER_DOWN": {
          target: "dragging",
          actions: ["setThumbDragOffset", "setPointerReason", "setPointerValue", "focusThumb"],
        },
        "THUMB.ARROW_DEC": {
          actions: ["decrementValue", "invokeOnChangeEnd"],
        },
        "THUMB.ARROW_INC": {
          actions: ["incrementValue", "invokeOnChangeEnd"],
        },
        "THUMB.HOME": {
          actions: ["setValueToMin", "invokeOnChangeEnd"],
        },
        "THUMB.END": {
          actions: ["setValueToMax", "invokeOnChangeEnd"],
        },
        "THUMB.BLUR": {
          target: "idle",
        },
      },
    },

    dragging: {
      entry: ["focusThumb"],
      effects: ["trackDrag"],
      on: {
        "DOC.POINTER_UP": {
          target: "focused",
          actions: ["invokeOnChangeEnd", "clearThumbDragOffset", "clearPointerReason"],
        },
        "DOC.POINTER_MOVE": {
          actions: ["setDragReason", "setPointerValue"],
        },
        "DRAG.CANCEL": {
          target: "focused",
          actions: ["clearThumbDragOffset", "clearPointerReason"],
        },
      },
    },
  },

  implementations: {
    effects: {
      trackFormControlState({ context, scope, send }) {
        return trackFormControl(dom.getRootEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            send({ type: "VALUE.SET", value: context.initial("value"), src: "form-reset" })
          },
        })
      },

      trackDrag({ scope, send, event, refs }) {
        return trackDrag(scope.getDoc(), {
          startPoint: event.point,
          pointerId: event.pointerId,
          onMove({ point }) {
            send({ type: "DOC.POINTER_MOVE", point, src: "drag" })
          },
          onEnd() {
            send({ type: "DOC.POINTER_UP", src: refs.get("pointerReason") })
          },
        })
      },
    },

    actions: {
      syncInputElement({ scope, context }) {
        dispatchInputValueEvent(dom.getHiddenInputEl(scope), { value: context.get("value") })
      },
      invokeOnChangeEnd({ context, prop, refs, event }) {
        const reason = event.src as ValueChangeReason | undefined
        const value = refs.get("nextValue") ?? context.get("value")
        refs.set("nextValue", null)
        prop("onValueChangeEnd")?.({ value, valueAsDegree: `${value}deg`, reason })
      },
      setPointerReason({ refs, event }) {
        refs.set("pointerReason", event.src as ValueChangeReason)
      },
      // Moving after a press on the control turns it into a drag
      setDragReason({ refs }) {
        refs.set("pointerReason", "drag")
      },
      clearPointerReason({ refs }) {
        refs.set("pointerReason", undefined)
      },
      setPointerValue({ scope, event, context, prop, refs }) {
        const controlEl = dom.getControlEl(scope)
        if (!controlEl) return
        const angularOffset = refs.get("thumbDragOffset") ?? 0
        const deg = getAngle(controlEl, event.point, prop("dir")) - angularOffset
        requestValue({ context, refs }, snapAngleToStep(deg, prop("step")))
      },
      setValueToMin({ context, refs }) {
        requestValue({ context, refs }, 0)
      },
      setValueToMax({ context, prop, refs }) {
        requestValue({ context, refs }, getLastAngle(prop("step")))
      },
      setValue({ context, event, prop, refs }) {
        refs.set("nextValue", null)
        context.set("value", snapAngleToStep(event.value, prop("step")))
      },
      decrementValue({ context, event, prop, refs }) {
        const value = moveAngle({ value: context.get("value"), delta: -event.step, step: prop("step") })
        requestValue({ context, refs }, value)
      },
      incrementValue({ context, event, prop, refs }) {
        const value = moveAngle({ value: context.get("value"), delta: event.step, step: prop("step") })
        requestValue({ context, refs }, value)
      },
      focusThumb({ scope, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getControlEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          // Pointer focus, so no focus ring in browsers that would show one
          dom.getThumbEl(scope)?.focus({ preventScroll: true, focusVisible: false })
        })
      },
      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },
      setThumbDragOffset({ refs, event }) {
        refs.set("thumbDragOffset", event.angularOffset ?? null)
      },
      clearThumbDragOffset({ refs }) {
        refs.set("thumbDragOffset", null)
      },
    },
  },
})

/** Sets the value and remembers it for `onValueChangeEnd` */
function requestValue({ context, refs }: Pick<Params<AngleSliderSchema>, "context" | "refs">, value: number) {
  refs.set("nextValue", value)
  context.set("value", value)
}
