import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { parts } from "./qr-code.anatomy"
import * as dom from "./qr-code.dom"
import type { QrCodeApi, QrCodeService } from "./qr-code.types"

export function connect<T extends PropTypes>(service: QrCodeService, normalize: NormalizeProps<T>): QrCodeApi<T> {
  const { context, computed, send, scope, prop } = service

  const encoded = computed("encoded")
  const paths = computed("paths")
  const pixelSize = prop("pixelSize")

  const height = encoded.size * pixelSize
  const width = encoded.size * pixelSize

  return {
    value: context.get("value"),
    setValue(value) {
      send({ type: "VALUE.SET", value })
    },
    getDataUrl(type, quality) {
      return dom.getDataUrl(scope, { type, quality })
    },

    getRootProps() {
      return normalize.element({
        ...parts.root.attrs(scope.id),
        style: {
          "--qrcode-pixel-size": `${pixelSize}px`,
          "--qrcode-width": `${width}px`,
          "--qrcode-height": `${height}px`,
          position: "relative",
        },
      })
    },

    getFrameProps() {
      return normalize.svg({
        ...parts.frame.attrs(scope.id),
        xmlns: "http://www.w3.org/2000/svg",
        viewBox: `0 0 ${encoded.size} ${encoded.size}`,
      })
    },

    getPatternProps() {
      return normalize.path({
        ...parts.pattern.attrs(scope.id),
        d: paths.pattern,
      })
    },

    getFinderProps() {
      return normalize.path({
        ...parts.finder.attrs(scope.id),
        d: paths.finder,
      })
    },

    getFinderDotProps() {
      return normalize.path({
        ...parts.finderDot.attrs(scope.id),
        d: paths.finderDot,
      })
    },

    getOverlayProps() {
      return normalize.element({
        ...parts.overlay.attrs(scope.id),
        id: dom.getOverlayId(scope),
        style: {
          position: "absolute",
          top: "50%",
          left: "50%",
          translate: "-50% -50%",
        },
      })
    },

    getDownloadTriggerProps(props) {
      return normalize.button({
        type: "button",
        ...parts.downloadTrigger.attrs(scope.id),
        onClick(event) {
          if (event.defaultPrevented) return
          send({ type: "DOWNLOAD_TRIGGER.CLICK", ...props })
        },
      })
    },
  }
}
