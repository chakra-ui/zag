import { contains, dataAttr, getEventKey, getEventPoint, getEventTarget } from "@zag-js/dom-query"
import { canvasToBlob, cropImageToCanvas } from "@zag-js/dom-query/image"
import { isVisibleSize, roundRect } from "@zag-js/utils/geometry"
import { handleStyle, hasEdge } from "@zag-js/utils/interaction"
import type { NormalizeProps, PropTypes, Required } from "@zag-js/types"
import { incrementValue, toPx } from "@zag-js/utils/number"
import { mergeWithDefault } from "@zag-js/utils/object"
import { parts } from "./image-cropper.anatomy"
import * as dom from "./image-cropper.dom"
import type {
  ImageCropperApi,
  ImageCropperService,
  ImageState,
  IntlTranslations,
  RootState,
  SelectionState,
} from "./image-cropper.types"
import { isEqualFlip, isValidRect, normalizeFlipState } from "./image-cropper.utils"
import { getCropRect, getCropSourcePoints, getImageTransformCss } from "./image-cropper.utils"

const defaultTranslations: Required<IntlTranslations> = {
  rootLabel: "Image cropper",
  rootRoleDescription: "Image cropper",
  previewLoading: "Image cropper preview loading",
  previewError: "Image failed to load",
  previewDescription({ crop, zoom, rotation }) {
    const zoomText = zoom != null && Number.isFinite(zoom) ? `${zoom.toFixed(2)}x zoom` : "default zoom"
    const rotationText =
      rotation != null && Number.isFinite(rotation) ? `${Math.round(rotation)} degrees rotation` : "0 degrees rotation"
    return `Image cropper preview, ${zoomText}, ${rotationText}. Crop positioned at ${crop.x}px from the left and ${crop.y}px from the top with a size of ${crop.width}px by ${crop.height}px.`
  },
  selectionLabel: ({ shape }) => `Crop selection area (${shape === "circle" ? "circle" : "rectangle"})`,
  selectionRoleDescription: "2d slider",
  selectionInstructions:
    "Use arrow keys to move the crop. Hold Alt with arrow keys to resize width or height. Press plus or minus to zoom.",
  selectionValueText({ shape, x, y, width, height }) {
    if (shape === "circle") {
      return `Position X ${x}px, Y ${y}px. Diameter ${width}px.`
    }
    return `Position X ${x}px, Y ${y}px. Size ${width}px by ${height}px.`
  },
}

export function connect<T extends PropTypes>(
  service: ImageCropperService,
  normalize: NormalizeProps<T>,
): ImageCropperApi<T> {
  const { scope, send, context, prop, state, computed } = service

  const dragging = state.matches("dragging")
  const panning = state.matches("panning")

  const translations = mergeWithDefault(defaultTranslations, prop("translations"))
  const fixedCropArea = prop("fixedCropArea")
  const cropShape = prop("cropShape")

  const zoom = context.get("zoom")
  const rotation = context.get("rotation")
  const flip = context.get("flip")
  const crop = context.get("crop")
  const offset = context.get("offset")
  const naturalSize = context.get("naturalSize")
  const viewportRect = context.get("viewportRect")

  const isImageReady = computed("isImageReady")
  const imageStatus = context.get("imageStatus")
  const isMeasured = computed("isMeasured")
  const roundedCrop = roundRect(crop)

  const shouldIgnoreTouchPointer = (event: { pointerType?: string; isPrimary?: boolean }) => {
    if (event.pointerType !== "touch") return false
    const isSecondaryTouch = event.isPrimary === false
    const pinchActive = context.get("pinchDistance") != null
    return isSecondaryTouch || pinchActive
  }

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return {
      fixed: !!fixedCropArea,
      shape: cropShape,
      pinch: context.get("pinchDistance") != null,
      dragging,
      panning,
    }
  }

  function getImageState(): ImageState {
    return {
      ready: isImageReady,
      error: imageStatus === "error",
      flipHorizontal: flip.horizontal,
      flipVertical: flip.vertical,
    }
  }

  function getSelectionState(): SelectionState {
    return {
      disabled: !!fixedCropArea,
      shape: cropShape,
      measured: isMeasured,
      dragging,
      panning,
    }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    zoom,
    rotation,
    flip,
    crop,
    offset,
    naturalSize,
    viewportRect,
    dragging,
    panning,

    setZoom(value) {
      send({ type: "ZOOM.SET", zoom: value })
    },

    zoomBy(delta) {
      send({ type: "ZOOM.SET", zoom: incrementValue(zoom, delta) })
    },

    setRotation(value) {
      send({ type: "ROTATION.SET", rotation: value })
    },

    rotateBy(degrees) {
      send({ type: "ROTATION.SET", rotation: rotation + degrees })
    },

    setFlip(nextFlip) {
      if (!nextFlip) return
      const normalized = normalizeFlipState(nextFlip, flip)
      if (isEqualFlip(normalized, flip)) return
      send({ type: "FLIP.SET", flip: normalized })
    },

    flipHorizontally(value) {
      const nextValue = typeof value === "boolean" ? value : !flip.horizontal
      if (nextValue === flip.horizontal) return
      send({ type: "FLIP.SET", flip: { horizontal: nextValue } })
    },

    flipVertically(value) {
      const nextValue = typeof value === "boolean" ? value : !flip.vertical
      if (nextValue === flip.vertical) return
      send({ type: "FLIP.SET", flip: { vertical: nextValue } })
    },

    resize(handlePlacement, delta) {
      if (!handlePlacement) return
      if (fixedCropArea) return

      let deltaX = 0
      let deltaY = 0

      if (hasEdge(handlePlacement, "w")) {
        deltaX = -delta
      } else if (hasEdge(handlePlacement, "e")) {
        deltaX = delta
      }

      if (hasEdge(handlePlacement, "n")) {
        deltaY = -delta
      } else if (hasEdge(handlePlacement, "s")) {
        deltaY = delta
      }

      send({ type: "CROP.RESIZE", handlePlacement, delta: { x: deltaX, y: deltaY } })
    },

    setCrop(nextCrop) {
      if (fixedCropArea) return
      if (!isValidRect(nextCrop)) return
      send({ type: "CROP.SET", crop: nextCrop, replaces: "crop" })
    },

    reset() {
      send({ type: "RESET" })
    },

    getCropData() {
      const exportParams = dom.getCropExportParams(service)
      const rect = getCropRect(exportParams)
      const width = Math.round(rect.width)
      const height = Math.round(rect.height)

      return {
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        width,
        height,
        corners: getCropSourcePoints(exportParams),
        outputSize: { width: Math.max(1, width), height: Math.max(1, height) },
        rotation,
        flipX: flip.horizontal,
        flipY: flip.vertical,
      }
    },

    async getCroppedImage(options = {}) {
      const { type = "image/png", quality = 1, output = "blob", maxSize } = options
      const imageEl = dom.getImageEl(scope)
      if (!imageEl || !isVisibleSize(naturalSize)) return null

      const exportParams = dom.getCropExportParams(service)
      const crop = { ...getCropRect(exportParams), rotation, flipX: flip.horizontal, flipY: flip.vertical }

      try {
        const canvas = await cropImageToCanvas(imageEl, crop, {
          maxSize,
          shape: cropShape,
          doc: imageEl.ownerDocument,
        })
        if (output === "dataUrl") return canvas.toDataURL(type, quality)
        return await canvasToBlob(canvas, type, quality)
      } catch {
        return null
      }
    },

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        role: "group",
        "aria-roledescription": translations.rootRoleDescription,
        "aria-label": translations.rootLabel,
        "aria-description": isImageReady
          ? translations.previewDescription({
              crop: roundedCrop,
              zoom: Number.isFinite(zoom) ? zoom : null,
              rotation: Number.isFinite(rotation) ? rotation : null,
            })
          : imageStatus === "error"
            ? translations.previewError
            : translations.previewLoading,
        "aria-live": "polite",
        "aria-controls": `${dom.getViewportId(scope)} ${dom.getSelectionId(scope)}`,
        "aria-busy": imageStatus === "loading" ? "true" : undefined,
        "data-fixed": dataAttr(rootState.fixed),
        "data-shape": rootState.shape,
        "data-pinch": dataAttr(rootState.pinch),
        "data-dragging": dataAttr(rootState.dragging),
        "data-panning": dataAttr(rootState.panning),
        style: {
          "--crop-width": toPx(crop.width),
          "--crop-height": toPx(crop.height),
          "--crop-x": toPx(crop.x),
          "--crop-y": toPx(crop.y),
          "--image-zoom": zoom,
          "--image-rotation": rotation,
          "--image-offset-x": toPx(offset.x),
          "--image-offset-y": toPx(offset.y),
        },
      })
    },

    getViewportProps() {
      const viewportId = dom.getViewportId(scope)

      return normalize.element({
        ...parts.viewport.attrs(scope.id),
        id: viewportId,
        role: "presentation",
        "data-disabled": dataAttr(!!fixedCropArea),
        style: {
          position: "relative",
          overflow: "hidden",
          touchAction: "none",
          userSelect: "none",
        },
        onPointerDown(event) {
          if (event.pointerType === "mouse" && event.button !== 0) return
          if (shouldIgnoreTouchPointer(event)) return

          const target = getEventTarget<HTMLElement>(event)
          const rootEl = dom.getRootEl(scope)

          if (!target || !rootEl || !contains(rootEl, target)) return

          const selectionEl = dom.getSelectionEl(scope)
          if (!fixedCropArea && contains(selectionEl, target)) return

          const handleEl = target.closest("[data-image-cropper-handle]") as HTMLElement | null
          if (handleEl && contains(rootEl, handleEl)) return

          const point = getEventPoint(event)
          send({ type: "VIEWPORT.POINTER_DOWN", point, pointerId: event.pointerId })
        },
      })
    },

    getImageState,
    getImageProps() {
      const imageState = getImageState()

      const transform = getImageTransformCss({ zoom, offset, rotation, flip })

      return normalize.img({
        ...parts.image.attrs(scope.id),
        draggable: false,
        role: "presentation",
        alt: "",
        "aria-hidden": true,
        "data-ready": dataAttr(imageState.ready),
        "data-error": dataAttr(imageState.error),
        "data-flip-horizontal": dataAttr(imageState.flipHorizontal),
        "data-flip-vertical": dataAttr(imageState.flipVertical),
        onLoad(event) {
          const imageEl = event.currentTarget as HTMLImageElement
          if (!imageEl?.complete) return
          const { naturalWidth: width, naturalHeight: height } = imageEl
          send({ type: "IMAGE.LOAD", src: "element", size: { width, height } })
        },
        onError() {
          send({ type: "IMAGE.ERROR" })
        },
        style: {
          pointerEvents: "none",
          userSelect: "none",
          objectFit: "fill",
          transform,
          transformOrigin: "center center",
          willChange: "transform",
        },
      })
    },

    getSelectionState,
    getSelectionProps() {
      const selectionState = getSelectionState()
      return normalize.element({
        ...parts.selection.attrs(scope.id),
        id: dom.getSelectionId(scope),
        tabIndex: 0,
        role: "slider",
        "aria-label": translations.selectionLabel({ shape: cropShape }),
        "aria-roledescription": translations.selectionRoleDescription,
        "aria-valuemin": 0,
        "aria-valuemax": isVisibleSize(viewportRect)
          ? Math.max(0, Math.round(viewportRect.width - crop.width))
          : Math.max(roundedCrop.x, 0),
        "aria-valuenow": roundedCrop.x,
        "aria-valuetext": translations.selectionValueText({ shape: cropShape, ...roundedCrop }),
        "aria-description": translations.selectionInstructions,
        "data-disabled": dataAttr(selectionState.disabled),
        "data-shape": selectionState.shape,
        "data-measured": dataAttr(selectionState.measured),
        "data-dragging": dataAttr(selectionState.dragging),
        "data-panning": dataAttr(selectionState.panning),
        style: {
          position: "absolute",
          top: "var(--crop-y)",
          left: "var(--crop-x)",
          width: "var(--crop-width)",
          height: "var(--crop-height)",
          touchAction: "none",
          visibility: selectionState.measured ? undefined : "hidden",
        },
        onPointerDown(event) {
          if (selectionState.disabled) {
            event.preventDefault()
            return
          }
          if (shouldIgnoreTouchPointer(event)) return
          const point = getEventPoint(event)
          send({ type: "SELECTION.POINTER_DOWN", point, pointerId: event.pointerId })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          const src = "selection"
          const { shiftKey, ctrlKey, metaKey, altKey } = event
          // physical arrows, even in RTL
          const key = getEventKey(event)

          const isZoomInKey = key === "+" || key === "="
          const isZoomOutKey = key === "-" || key === "_"

          if (isZoomInKey || isZoomOutKey) {
            const delta = isZoomInKey ? -1 : 1
            send({ type: "ZOOM.CHANGE", trigger: "keyboard", delta })
            event.preventDefault()
            return
          }

          const isArrowKey = key === "ArrowUp" || key === "ArrowDown" || key === "ArrowLeft" || key === "ArrowRight"
          if (!isArrowKey) return

          // In fixed crop mode there's nothing to resize or move, plain arrow keys pan the image instead.
          // Alt+Arrow keeps meaning "resize", which doesn't apply here, so it's a no-op.
          if (selectionState.disabled) {
            if (altKey) return
            send({ type: "OFFSET.NUDGE", key, src, shiftKey, ctrlKey, metaKey })
            event.preventDefault()
            return
          }

          if (altKey) {
            const handlePlacement = key === "ArrowUp" || key === "ArrowDown" ? "s" : "e"
            send({
              type: "CROP.NUDGE_RESIZE",
              handlePlacement,
              key,
              src,
              shiftKey,
              ctrlKey,
              metaKey,
            })
            event.preventDefault()
            return
          }

          send({ type: "CROP.NUDGE_MOVE", key, src, shiftKey, ctrlKey, metaKey })
          event.preventDefault()
        },
      })
    },

    getHandleProps(props) {
      const handlePlacement = props.placement
      const disabled = !!fixedCropArea

      return normalize.element({
        ...parts.handle.attrs(scope.id),
        "data-placement": handlePlacement,
        "aria-hidden": "true",
        role: "presentation",
        "data-disabled": dataAttr(disabled),
        style: handleStyle(handlePlacement, { align: "center", edgeLength: "96%" }),
        onPointerDown(event) {
          if (disabled) {
            event.preventDefault()
            return
          }
          if (shouldIgnoreTouchPointer(event)) return
          const point = getEventPoint(event)

          send({ type: "SELECTION.POINTER_DOWN", point, handlePlacement, pointerId: event.pointerId })
        },
      })
    },

    getGridProps(props) {
      const axis = props.axis
      const isMeasured = computed("isMeasured")

      return normalize.element({
        ...parts.grid.attrs(scope.id),
        "aria-hidden": "true",
        "data-axis": axis,
        "data-dragging": dataAttr(dragging),
        "data-panning": dataAttr(panning),
        style: {
          position: "absolute",
          inset: axis === "horizontal" ? "33.33% 0" : "0 33.33%",
          pointerEvents: "none",
          visibility: isMeasured ? undefined : "hidden",
        },
      })
    },
  }
}
