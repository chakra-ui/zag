import { createMachine, type Params } from "@zag-js/core"
import { trackDrag } from "@zag-js/dom-query/drag"
import { getStroke } from "./get-stroke"
import { getSvgPathFromStroke } from "./get-svg-path"
import * as dom from "./signature-pad.dom"
import type { Point, SignaturePadSchema } from "./signature-pad.types"

export const machine = createMachine<SignaturePadSchema>({
  props({ props }) {
    return {
      defaultPaths: [],
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
      drawing: {
        size: 2,
        thinning: 0.7,
        smoothing: 0.4,
        streamline: 0.6,
        simulatePressure: false,
        ...props.drawing,
      },
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable }) {
    return {
      paths: bindable<string[]>(() => ({
        defaultValue: prop("defaultPaths"),
        value: prop("paths"),
        sync: true,
        onChange(value) {
          prop("onDraw")?.({ paths: value, currentPath: null })
        },
      })),
      currentPoints: bindable<Point[]>(() => ({
        defaultValue: [],
      })),
      currentPath: bindable<string | null>(() => ({
        defaultValue: null,
      })),
    }
  },

  computed: {
    isInteractive: ({ prop }) => !(prop("disabled") || prop("readOnly")),
    isEmpty: ({ context }) => context.get("paths").length === 0,
  },

  on: {
    CLEAR: {
      actions: ["clearPoints", "focusCanvasEl"],
    },
  },

  states: {
    idle: {
      on: {
        POINTER_DOWN: {
          target: "drawing",
          actions: ["addPoint"],
        },
      },
    },
    drawing: {
      effects: ["trackDrag"],
      on: {
        POINTER_MOVE: {
          actions: ["addPoint", "invokeOnDraw"],
        },
        POINTER_UP: {
          target: "idle",
          actions: ["endStroke"],
        },
      },
    },
  },

  implementations: {
    effects: {
      trackDrag({ scope, send, event }) {
        const doc = scope.getDoc()
        return trackDrag(doc, {
          startPoint: event.clientPoint,
          pointerId: event.pointerId,
          onMove({ events }) {
            const controlEl = dom.getControlEl(scope)
            if (!controlEl) return
            const { left, top } = controlEl.getBoundingClientRect()
            for (const e of events) {
              send({
                type: "POINTER_MOVE",
                point: { x: e.clientX - left, y: e.clientY - top },
                pressure: e.pressure,
                pointerType: e.pointerType,
              })
            }
          },
          onEnd() {
            send({ type: "POINTER_UP" })
          },
        })
      },
    },
    actions: {
      addPoint({ context, event, prop }) {
        // A mouse or finger reports a fixed or unreliable pressure; only a pen's changes the width
        const pressure = event.pointerType === "pen" ? event.pressure : undefined
        const nextPoints = [...context.get("currentPoints"), { ...event.point, pressure }]
        context.set("currentPoints", nextPoints)
        const stroke = getStroke(nextPoints, prop("drawing"))
        context.set("currentPath", getSvgPathFromStroke(stroke))
      },
      endStroke(params) {
        const { context } = params
        const nextPaths = [...context.get("paths"), context.get("currentPath")!]
        context.set("paths", nextPaths)
        context.set("currentPoints", [])
        context.set("currentPath", null)
        invokeOnDrawEnd(params, nextPaths)
      },
      clearPoints(params) {
        const { context } = params
        context.set("currentPoints", [])
        context.set("paths", [])
        context.set("currentPath", null)
        invokeOnDrawEnd(params, [])
      },
      focusCanvasEl({ scope }) {
        queueMicrotask(() => {
          scope.getActiveElement()?.focus({ preventScroll: true })
        })
      },
      invokeOnDraw({ context, prop }) {
        prop("onDraw")?.({
          paths: context.get("paths"),
          currentPath: context.get("currentPath"),
        })
      },
    },
  },
})

// Takes the paths just set: a controlled `paths` prop may not reflect them yet
function invokeOnDrawEnd({ prop, scope }: Params<SignaturePadSchema>, paths: string[]) {
  prop("onDrawEnd")?.({
    paths: [...paths],
    getDataUrl(type, quality = 0.92) {
      if (paths.length === 0) return Promise.resolve("")
      return dom.getDataUrl(scope, { type, quality })
    },
  })
}
