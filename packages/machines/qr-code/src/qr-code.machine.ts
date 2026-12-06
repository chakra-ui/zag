import { createMachine, memo } from "@zag-js/core"
import { resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import { callAll } from "@zag-js/utils/functions"
import { isEqual } from "@zag-js/utils/object"
import { encode, getPaths, type QrCodeRect } from "@zag-js/utils/qr-code"
import * as dom from "./qr-code.dom"
import type { QrCodeSchema } from "./qr-code.types"

export const machine = createMachine<QrCodeSchema>({
  props({ props }) {
    return {
      defaultValue: "",
      pixelSize: 10,
      ...props,
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable }) {
    return {
      value: bindable(() => ({
        value: prop("value"),
        defaultValue: prop("defaultValue"),
        onChange(value) {
          prop("onValueChange")?.({ value })
        },
      })),
      excavation: bindable<QrCodeRect | null>(() => ({
        defaultValue: null,
        isEqual,
      })),
    }
  },

  watch({ track, prop, action }) {
    track([() => prop("excavate")], () => {
      action(["syncExcavation"])
    })
  },

  computed: {
    encoded: memo(
      ({ context, prop }) => [context.get("value"), prop("encoding")],
      ([value, encoding]) => encode(value, encoding),
    ),
    // Lists the inputs instead of `encoded`, so it never deep-compares the module grid
    paths: memo(
      ({ context, prop }) => [
        context.get("value"),
        prop("encoding"),
        prop("shape"),
        context.get("excavation"),
        prop("finderMode"),
      ],
      ([, encoding, shape, excavation, finderMode], { computed }) => {
        const encoded = computed("encoded")
        const paths = getPaths(encoded, {
          shape,
          excavation: excavation && toModules(excavation, encoded.size),
          border: encoding?.border ?? 1,
          invert: !!encoding?.invert,
        })
        if (finderMode === "separate") return paths
        return { pattern: paths.pattern + paths.finder + paths.finderDot, finder: "", finderDot: "" }
      },
    ),
  },

  effects: ["trackOverlaySize"],

  states: {
    idle: {
      on: {
        "VALUE.SET": {
          actions: ["setValue"],
        },
        "OVERLAY.RESIZE": {
          actions: ["syncExcavation"],
        },
        "DOWNLOAD_TRIGGER.CLICK": {
          actions: ["downloadQrCode"],
        },
      },
    },
  },

  implementations: {
    effects: {
      trackOverlaySize({ scope, send, prop }) {
        const frameEl = dom.getFrameEl(scope)
        const overlayEl = dom.getOverlayEl(scope)
        if (!frameEl || !overlayEl) return
        const sync = () => {
          if (prop("excavate")) send({ type: "OVERLAY.RESIZE" })
        }
        return callAll(resizeObserverBorderBox.observe(frameEl, sync), resizeObserverBorderBox.observe(overlayEl, sync))
      },
    },

    actions: {
      syncExcavation({ context, prop, scope }) {
        const frameEl = dom.getFrameEl(scope)
        const overlayEl = dom.getOverlayEl(scope)
        const excavate = prop("excavate") && frameEl && overlayEl
        context.set("excavation", excavate ? dom.getOverlayRect(frameEl, overlayEl) : null)
      },
      setValue({ context, event }) {
        context.set("value", event.value)
      },
      downloadQrCode({ event, scope }) {
        const { mimeType, quality, fileName } = event
        const doc = scope.getDoc()
        dom.getDataUrl(scope, { type: mimeType, quality }).then((dataUri) => {
          const a = doc.createElement("a")
          a.href = dataUri
          a.rel = "noopener"
          a.download = fileName
          a.click()
          setTimeout(() => {
            a.remove()
          }, 0)
        })
      },
    },
  },
})

function toModules(rect: QrCodeRect, size: number): QrCodeRect {
  return { x: rect.x * size, y: rect.y * size, width: rect.width * size, height: rect.height * size }
}
