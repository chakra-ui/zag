import { createMachine, type Params } from "@zag-js/core"
import { getRelativePoint, trackPointerMove } from "@zag-js/dom-query"
import getStroke from "perfect-freehand"
import { getSvgPathFromStroke } from "./get-svg-path"
import * as dom from "./signature-pad.dom"
import type { Point, SignaturePadSchema } from "./signature-pad.types"

export const machine = createMachine<SignaturePadSchema>({
  props({ props }) {
    return {
      defaultPaths: [],
      ...props,
      drawing: {
        size: 2,
        simulatePressure: false,
        thinning: 0.7,
        smoothing: 0.4,
        streamline: 0.6,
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
      effects: ["trackPointerMove"],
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
      trackPointerMove({ scope, send }) {
        const doc = scope.getDoc()
        return trackPointerMove(doc, {
          onPointerMove({ event, point }) {
            const controlEl = dom.getControlEl(scope)
            if (!controlEl) return
            const { offset } = getRelativePoint(point, controlEl)
            send({ type: "POINTER_MOVE", point: offset, pressure: event.pressure })
          },
          onPointerUp() {
            send({ type: "POINTER_UP" })
          },
        })
      },
    },
    actions: {
      addPoint({ context, event, prop }) {
        const nextPoints = [...context.get("currentPoints"), event.point]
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
