import { AnimationFrame, isFocusOutside } from "@zag-js/dom-query"
import { dispatchInputValueEvent } from "@zag-js/dom-query/form"
import { trackDrag } from "@zag-js/dom-query/drag"
import { createMachine } from "@zag-js/core"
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
    }
  },

  refs() {
    return {
      thumbDragOffset: null,
      pointerReason: undefined,
      focusFrame: AnimationFrame.create(),
    }
  },

  computed: {
    interactive: ({ prop }) => !(prop("disabled") || prop("readOnly")),
    valueAsDegree: ({ context }) => `${context.get("value")}deg`,
  },

  watch({ track, context, action }) {
    track([() => context.get("value")], () => {
      action(["syncInputElement"])
    })
  },

  initialState() {
    return "idle"
  },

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
      },
    },
  },

  implementations: {
    effects: {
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
      invokeOnChangeEnd({ context, prop, computed, event }) {
        const reason = event.src as ValueChangeReason | undefined
        prop("onValueChangeEnd")?.({
          value: context.get("value"),
          valueAsDegree: computed("valueAsDegree"),
          reason,
        })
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
        context.set("value", snapAngleToStep(deg, prop("step")))
      },
      setValueToMin({ context }) {
        context.set("value", 0)
      },
      setValueToMax({ context, prop }) {
        context.set("value", getLastAngle(prop("step")))
      },
      setValue({ context, event, prop }) {
        context.set("value", snapAngleToStep(event.value, prop("step")))
      },
      decrementValue({ context, event, prop }) {
        context.set("value", moveAngle({ value: context.get("value"), delta: -event.step, step: prop("step") }))
      },
      incrementValue({ context, event, prop }) {
        context.set("value", moveAngle({ value: context.get("value"), delta: event.step, step: prop("step") }))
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
