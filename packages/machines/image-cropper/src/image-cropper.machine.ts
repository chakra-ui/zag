import { createMachine, type Params } from "@zag-js/core"
import { addDomEvent, getEventTarget } from "@zag-js/dom-query"
import { createSharedMutationObserver, resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import { trackDrag } from "@zag-js/dom-query/drag"
import {
  addPoints,
  applyMatrix,
  distance as getPointDistance,
  getCenterPoint,
  getMidpoint,
  isPointEqual,
  isRectEqual,
  isSizeEqual,
  isVisibleSize,
  scaleMatrix,
  scaleRect,
  subtractPoints,
  ZERO_POINT,
} from "@zag-js/utils/geometry"
import { arrowDelta, centerIn, centerOn, createBoxEdit, resizeBox, stepBox } from "@zag-js/utils/interaction"
import type { Point, Rect, Size } from "@zag-js/types"
import { callAll } from "@zag-js/utils/functions"
import { clampValue, wrap } from "@zag-js/utils/number"
import * as dom from "./image-cropper.dom"
import type { BoundingRect, FlipState, HandlePlacement, ImageCropperSchema, ImageStatus } from "./image-cropper.types"
import {
  clampOffset,
  computeDefaultCropDimensions,
  constrainCrop,
  getCoverZoom,
  getCropLimits,
  getNextZoom,
  getNudgeStep,
  getCropBounds,
  isAspectRatioEqual,
  isEqualFlip,
  MIN_PINCH_DISTANCE,
  normalizeFlipState,
  resolveCropAspectRatio,
  scaleCropToRatio,
  clampToImage,
  rotateBy,
  zoomAt,
  type CropConstraints,
  type CropState,
} from "./image-cropper.utils"

const imageObserver = /* @__PURE__ */ createSharedMutationObserver({
  childList: true,
  subtree: true,
  attributeFilter: ["src", "srcset"],
})

export const machine = createMachine<ImageCropperSchema>({
  props({ props }) {
    return {
      minWidth: 40,
      minHeight: 40,
      maxWidth: Number.POSITIVE_INFINITY,
      maxHeight: Number.POSITIVE_INFINITY,
      defaultZoom: 1,
      zoomStep: 0.1,
      zoomSensitivity: 2,
      minZoom: 1,
      maxZoom: 5,
      defaultRotation: 0,
      defaultFlip: { horizontal: false, vertical: false },
      fixedCropArea: false,
      cropShape: "rectangle",
      nudgeStep: 1,
      nudgeStepShift: 10,
      nudgeStepCtrl: 50,
      ...props,
    }
  },

  context({ bindable, prop }) {
    return {
      naturalSize: bindable<Size>(() => ({
        defaultValue: { width: 0, height: 0 },
      })),
      imageStatus: bindable<ImageStatus>(() => ({
        defaultValue: "loading",
      })),
      crop: bindable<Rect>(() => ({
        defaultValue: { x: 0, y: 0, width: 0, height: 0 },
        onChange(crop) {
          prop("onCropChange")?.({ crop })
        },
      })),
      pointerStart: bindable<Point | null>(() => ({
        defaultValue: null,
      })),
      handlePlacement: bindable<HandlePlacement | null>(() => ({
        defaultValue: null,
      })),
      shiftLockRatio: bindable<number | null>(() => ({
        defaultValue: null,
      })),
      pinchDistance: bindable<number | null>(() => ({
        defaultValue: null,
      })),
      pinchMidpoint: bindable<Point | null>(() => ({
        defaultValue: null,
      })),
      zoom: bindable<number>(() => {
        const zoom = prop("zoom")
        return {
          defaultValue: clampValue(zoom ?? prop("defaultZoom"), prop("minZoom"), prop("maxZoom")),
          value: zoom === undefined ? undefined : clampValue(zoom, prop("minZoom"), prop("maxZoom")),
          onChange(zoom) {
            prop("onZoomChange")?.({ zoom })
          },
        }
      }),
      rotation: bindable<number>(() => ({
        defaultValue: prop("defaultRotation"),
        value: prop("rotation"),
        onChange(rotation) {
          prop("onRotationChange")?.({ rotation })
        },
      })),
      flip: bindable<FlipState>(() => {
        const defaultFlip = prop("defaultFlip")
        return {
          defaultValue: { ...defaultFlip },
          value: prop("flip"),
          onChange(flip) {
            prop("onFlipChange")?.({ flip })
          },
        }
      }),
      zoomUndo: bindable<CropState | null>(() => ({
        defaultValue: null,
      })),
      offset: bindable<Point>(() => ({
        defaultValue: ZERO_POINT,
      })),
      offsetStart: bindable<Point | null>(() => ({
        defaultValue: null,
      })),
      viewportRect: bindable<BoundingRect>(() => ({
        defaultValue: { width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0 },
      })),
    }
  },

  refs({ context }) {
    return {
      edit: null,
      rotation: context.get("rotation"),
      zoom: context.get("zoom"),
    }
  },

  initialState() {
    return "idle"
  },

  effects: ["trackImageSource"],

  on: {
    "PINCH.START": {
      actions: ["setPinchDistance"],
    },
    "PINCH.MOVE": {
      actions: ["handlePinchMove"],
    },
    "PINCH.END": {
      actions: ["clearPinchDistance"],
    },
    "ZOOM.SET": {
      actions: ["updateZoom"],
    },
    "ROTATION.SET": {
      actions: ["setRotation"],
    },
    "ROTATION.SYNC": {
      actions: ["syncRotation"],
    },
    "ZOOM.SYNC": {
      actions: ["syncZoom"],
    },
    "IMAGE.ERROR": {
      actions: ["setImageError"],
    },
    "IMAGE_SOURCE.CHANGE": {
      target: "idle",
      actions: ["resetForNewImage"],
    },
    "FLIP.SET": {
      actions: ["setFlip"],
    },
    "CROP.RESIZE": {
      guard: "canResizeCrop",
      actions: ["resizeCrop"],
    },
    "CROP.SET": {
      guard: "canResizeCrop",
      actions: ["setCrop"],
    },
    "VIEWPORT.RESIZE": {
      actions: ["resizeViewport"],
    },
    RESET: {
      actions: ["resetToInitialState"],
    },
    "ASPECT_RATIO.CHANGE": {
      guard: "hasViewportRect",
      actions: ["adjustCropAspectRatio"],
    },
  },

  computed: {
    isMeasured: ({ context }) => isVisibleSize(context.get("viewportRect")) && isVisibleSize(context.get("crop")),
    isImageReady: ({ context }) => isVisibleSize(context.get("naturalSize")),
  },

  watch({ track, context, prop, send }) {
    track([() => context.get("zoom"), () => context.get("zoomUndo")?.zoom], () => {
      send({ type: "ZOOM.SYNC" })
    })

    track([() => context.get("rotation")], () => {
      send({ type: "ROTATION.SYNC" })
    })

    track([() => prop("aspectRatio"), () => prop("cropShape")], () => {
      send({ type: "ASPECT_RATIO.CHANGE", src: "prop" })
    })
  },

  states: {
    idle: {
      entry: ["checkImageStatus"],
      effects: ["trackViewportResize", "trackWheelEvent", "trackTouchEvents"],
      on: {
        "IMAGE.LOAD": {
          actions: ["setNaturalSize"],
        },
        "DEFAULT_CROP.SET": {
          actions: ["setDefaultCrop"],
        },
        "SELECTION.POINTER_DOWN": {
          guard: "canDragSelection",
          target: "dragging",
          actions: ["setPointerStart", "setCropStart", "setHandlePosition"],
        },
        "VIEWPORT.POINTER_DOWN": {
          guard: "canPan",
          target: "panning",
          actions: ["setPointerStart", "setOffsetStart"],
        },
        "ZOOM.CHANGE": {
          guard: "hasViewportRect",
          actions: ["updateZoom"],
        },
        "CROP.NUDGE_RESIZE": {
          guard: "hasViewportRect",
          actions: ["nudgeResizeCrop"],
        },
        "CROP.NUDGE_MOVE": {
          guard: "hasViewportRect",
          actions: ["nudgeMoveCrop"],
        },
        "OFFSET.NUDGE": {
          guard: "hasViewportRect",
          actions: ["nudgePan"],
        },
      },
    },

    dragging: {
      effects: ["trackDrag"],
      on: {
        POINTER_MOVE: {
          actions: ["updateCrop"],
        },
        POINTER_UP: {
          target: "idle",
          actions: [
            "clearPointerStart",
            "clearCropStart",
            "clearHandlePosition",
            "clearOffsetStart",
            "clearShiftRatio",
          ],
        },
        ESCAPE: {
          target: "idle",
          actions: [
            "restoreCropStart",
            "clearPointerStart",
            "clearCropStart",
            "clearHandlePosition",
            "clearOffsetStart",
            "clearShiftRatio",
          ],
        },
      },
    },

    panning: {
      effects: ["trackDrag"],
      on: {
        POINTER_MOVE: {
          actions: ["updatePanOffset"],
        },
        POINTER_UP: {
          target: "idle",
          actions: ["clearPointerStart", "clearOffsetStart"],
        },
        ESCAPE: {
          target: "idle",
          actions: ["restoreOffsetStart", "clearPointerStart", "clearOffsetStart"],
        },
      },
    },
  },

  implementations: {
    guards: {
      hasViewportRect({ context }) {
        return isVisibleSize(context.get("viewportRect"))
      },
      canResizeCrop({ context, prop }) {
        return !prop("fixedCropArea") && isVisibleSize(context.get("viewportRect"))
      },
      canPan({ context }) {
        return isVisibleSize(context.get("naturalSize")) && isVisibleSize(context.get("viewportRect"))
      },
      canDragSelection({ context, prop }) {
        return isVisibleSize(context.get("viewportRect")) && !prop("fixedCropArea")
      },
    },

    actions: {
      checkImageStatus({ send, scope, context }) {
        const naturalSize = context.get("naturalSize")
        const imageEl = dom.getImageEl(scope)
        if (!imageEl?.complete) return

        const { naturalWidth: width, naturalHeight: height } = imageEl

        if (imageEl.currentSrc && !isVisibleSize({ width, height })) {
          send({ type: "IMAGE.ERROR" })
          return
        }

        if (isVisibleSize({ width, height }) && !isVisibleSize(naturalSize)) {
          send({ type: "IMAGE.LOAD", src: "ssr", size: { width, height } })
        }
      },

      setNaturalSize({ event, context, send }) {
        context.set("naturalSize", event.size)
        context.set("imageStatus", "loaded")

        // a `srcset` switching resolution loads the same image again
        if (isVisibleSize(context.get("crop"))) return
        send({ type: "DEFAULT_CROP.SET", src: "init" })
      },

      setDefaultCrop(params) {
        const { context, prop, scope } = params
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        const viewportRect = getBoundingRect(viewportEl)
        if (!isVisibleSize(viewportRect)) return

        context.set("viewportRect", viewportRect)

        const state = getCropState(params)
        const constraints = getCropConstraints(params)
        const bounds = getCropBounds(state, constraints)

        const size = computeDefaultCropDimensions(bounds, constraints.aspectRatio, constraints.fixedCropArea)
        const crop = prop("defaultCrop") ?? { ...centerIn(size, bounds), ...size }

        setCropState(params, clampToImage({ ...state, crop: constrainCrop(crop, bounds, constraints) }, constraints))
      },

      resetForNewImage({ context, refs }) {
        refs.set("edit", null)
        refs.set("rotation", context.initial("rotation"))
        refs.set("zoom", context.initial("zoom"))
        context.set("naturalSize", { width: 0, height: 0 })
        context.set("imageStatus", "loading")
        context.set("crop", { x: 0, y: 0, width: 0, height: 0 })
        context.set("zoom", context.initial("zoom"))
        context.set("rotation", context.initial("rotation"))
        context.set("flip", context.initial("flip"))
        context.set("offset", ZERO_POINT)
      },

      setImageError({ context }) {
        context.set("naturalSize", { width: 0, height: 0 })
        context.set("imageStatus", "error")
      },

      setPointerStart({ event, context }) {
        const point = event.point
        if (!point) return

        context.set("pointerStart", point)
      },

      setOffsetStart({ context }) {
        const offset = context.get("offset")
        context.set("offsetStart", { ...offset })
      },

      restoreCropStart({ context, refs }) {
        const edit = refs.get("edit")
        if (edit) context.set("crop", edit.box)
      },

      restoreOffsetStart({ context }) {
        const offsetStart = context.get("offsetStart")
        if (offsetStart) context.set("offset", offsetStart)
      },

      setCropStart({ context, event, refs }) {
        const box = context.get("crop")
        const { point, handlePlacement: handle } = event
        const edit = handle
          ? createBoxEdit({ type: "resize", box, handle, point })
          : createBoxEdit({ type: "move", box, point })
        refs.set("edit", edit)
      },

      updateCrop(params) {
        const { context, event, prop, refs } = params
        const edit = refs.get("edit")
        if (!edit) return

        const cropShape = prop("cropShape")
        const aspectRatioProp = prop("aspectRatio")

        // Shift locks a free resize to the crop's ratio when it was pressed
        const shiftLock = edit.type === "resize" && event.shiftKey && aspectRatioProp == null && cropShape !== "circle"
        if (!shiftLock) context.set("shiftLockRatio", null)
        else if (context.get("shiftLockRatio") == null) {
          const { width, height } = context.get("crop")
          if (width > 0 && height > 0) context.set("shiftLockRatio", width / height)
        }

        const constraints = getCropConstraints(params)
        const bounds = getCropBounds(getCropState(params), constraints)

        const nextCrop = edit.update(event.point, {
          boundary: bounds,
          ...getCropLimits(constraints, bounds),
          aspectRatio: context.get("shiftLockRatio") ?? constraints.aspectRatio,
          origin: event.altKey ? "center" : "extent",
        })

        context.set("crop", nextCrop)
      },

      updatePanOffset({ context, event, prop }) {
        const point = event.point
        const pointerStart = context.get("pointerStart")
        const offsetStart = context.get("offsetStart")

        if (!point || !pointerStart || !offsetStart) return

        const zoom = context.get("zoom")
        const rotation = context.get("rotation")
        const viewportRect = context.get("viewportRect")

        const delta = subtractPoints(point, pointerStart)

        const nextOffset = clampOffset({
          zoom,
          rotation,
          viewportSize: viewportRect,
          offset: addPoints(offsetStart, delta),
          fixedCropArea: prop("fixedCropArea"),
          crop: context.get("crop"),
        })

        context.set("offset", nextOffset)
      },

      setHandlePosition({ event, context }) {
        const position = event.handlePlacement
        if (!position) return
        context.set("handlePlacement", position)
      },

      setRotation({ context, event }) {
        context.set("rotation", wrap(event.rotation, 360))
      },

      syncRotation(params) {
        const { context, refs } = params
        const rotation = context.get("rotation")
        const delta = rotation - refs.get("rotation")
        refs.set("rotation", rotation)

        const state = getCropState(params)
        if (delta === 0 || !isVisibleSize(state.viewportSize) || !isVisibleSize(state.crop)) return

        setCropState(params, rotateBy(state, delta, getCropConstraints(params)))
      },

      setFlip({ context, event }) {
        const nextFlip = event.flip as Partial<FlipState> | undefined
        if (!nextFlip) return
        const currentFlip = context.get("flip")
        const normalized = normalizeFlipState(nextFlip, currentFlip)
        if (isEqualFlip(normalized, currentFlip)) return
        context.set("flip", normalized)
      },

      resizeCrop(params) {
        const { context, event } = params
        const { handlePlacement, delta } = event
        if (!handlePlacement) return

        const constraints = getCropConstraints(params)
        const bounds = getCropBounds(getCropState(params), constraints)

        const nextCrop = resizeBox(context.get("crop"), delta, handlePlacement, {
          boundary: bounds,
          ...getCropLimits(constraints, bounds),
          aspectRatio: constraints.aspectRatio,
        })

        context.set("crop", nextCrop)
      },

      clearPointerStart({ context }) {
        context.set("pointerStart", null)
      },

      clearCropStart({ refs }) {
        refs.set("edit", null)
      },

      clearHandlePosition({ context }) {
        context.set("handlePlacement", null)
      },

      clearOffsetStart({ context }) {
        context.set("offsetStart", null)
      },

      clearShiftRatio({ context }) {
        context.set("shiftLockRatio", null)
      },

      updateZoom(params) {
        const { context, event, prop } = params
        const state = getCropState(params)
        const constraints = getCropConstraints(params)

        // a fixed crop must stay covered, which can need more than `minZoom` once the image turns
        const coverZoom = constraints.fixedCropArea ? getCoverZoom(state.crop, state.viewportSize, state.rotation) : 0
        const minZoom = Math.max(prop("minZoom"), coverZoom)

        const nextZoom = getNextZoom(
          { zoom: event.zoom, delta: event.delta, scale: event.scale, trigger: event.trigger },
          state.zoom,
          {
            min: minZoom,
            max: Math.max(prop("maxZoom"), minZoom),
            step: Math.abs(prop("zoomStep")),
            sensitivity: Math.max(0, prop("zoomSensitivity")),
          },
        )
        if (nextZoom === null) return

        const panDelta = event.panDelta ?? ZERO_POINT
        if (nextZoom === state.zoom && isPointEqual(panDelta, ZERO_POINT)) return

        const anchor = event.point ?? getCenterPoint(state.crop)
        if (prop("zoom") !== undefined && !context.get("zoomUndo")) context.set("zoomUndo", state)
        setCropState(params, zoomAt(state, nextZoom, anchor, panDelta, constraints))
      },

      syncZoom(params) {
        const { context, refs } = params
        const zoom = context.get("zoom")
        const undo = context.get("zoomUndo")
        context.set("zoomUndo", null)

        const state = getCropState(params)
        if (zoom === state.zoom) return
        if (undo?.zoom === zoom) return setCropState(params, undo)
        if (!isVisibleSize(state.viewportSize) || !isVisibleSize(state.crop)) return void refs.set("zoom", zoom)
        setCropState(params, zoomAt(state, zoom, getCenterPoint(state.crop), ZERO_POINT, getCropConstraints(params)))
      },

      setPinchDistance({ context, event, send }) {
        const touches = Array.isArray(event.touches) ? event.touches : []
        if (touches.length < 2) return
        if (context.get("pointerStart") !== null) {
          send({ type: "POINTER_UP", src: "pinch" })
        }
        const [first, second] = touches
        const distance = getPointDistance(first, second)
        const midpoint = getMidpoint(first, second)

        context.set("pinchDistance", distance)
        context.set("pinchMidpoint", midpoint)
      },

      handlePinchMove({ context, event, send }) {
        const touches = Array.isArray(event.touches) ? event.touches : []
        if (touches.length < 2) return

        const [first, second] = touches
        const distance = getPointDistance(first, second)

        const lastDistance = context.get("pinchDistance")
        const lastMidpoint = context.get("pinchMidpoint")
        const midpoint = getMidpoint(first, second)

        if (lastDistance != null && lastDistance > 0 && lastMidpoint != null) {
          const delta = lastDistance - distance
          const scale = distance / lastDistance
          const distanceChange = Math.abs(delta)

          // Improve smoothing by ignoring very small changes
          const hasSignificantZoom = distanceChange > MIN_PINCH_DISTANCE

          const panDelta = subtractPoints(midpoint, lastMidpoint)

          send({
            type: "ZOOM.CHANGE",
            trigger: "touch",
            delta,
            scale: hasSignificantZoom ? scale : 1,
            point: midpoint,
            panDelta,
          })
        }

        context.set("pinchDistance", distance)
        context.set("pinchMidpoint", midpoint)
      },

      clearPinchDistance({ context }) {
        context.set("pinchDistance", null)
        context.set("pinchMidpoint", null)
      },

      nudgeResizeCrop(params) {
        const { context, event, prop } = params
        const { key, handlePlacement, shiftKey, ctrlKey, metaKey } = event
        const crop = context.get("crop")

        const step = getNudgeStep(prop, { shiftKey, ctrlKey, metaKey })
        const constraints = getCropConstraints(params)
        const bounds = getCropBounds(getCropState(params), constraints)

        const nextCrop = stepBox(
          crop,
          { type: "resize", key, step, handle: handlePlacement },
          { boundary: bounds, ...getCropLimits(constraints, bounds), aspectRatio: constraints.aspectRatio },
        )

        context.set("crop", nextCrop)
      },

      setCrop(params) {
        const { context, event } = params
        const constraints = getCropConstraints(params)
        const nextCrop = constrainCrop(event.crop, getCropBounds(getCropState(params), constraints), constraints)
        if (isRectEqual(nextCrop, context.get("crop"))) return

        context.set("crop", nextCrop)
      },

      nudgeMoveCrop(params) {
        const { context, event, prop } = params
        const { key, shiftKey, ctrlKey, metaKey } = event
        const crop = context.get("crop")

        const step = getNudgeStep(prop, { shiftKey, ctrlKey, metaKey })
        const nextCrop = stepBox(
          crop,
          { type: "move", key, step },
          { boundary: getCropBounds(getCropState(params), getCropConstraints(params)) },
        )

        context.set("crop", nextCrop)
      },

      nudgePan({ context, event, prop }) {
        const { key, shiftKey, ctrlKey, metaKey } = event
        const zoom = context.get("zoom")
        const rotation = context.get("rotation")
        const viewportRect = context.get("viewportRect")

        const step = getNudgeStep(prop, { shiftKey, ctrlKey, metaKey })
        const delta = arrowDelta(key, step)

        const nextOffset = clampOffset({
          zoom,
          rotation,
          viewportSize: viewportRect,
          offset: addPoints(context.get("offset"), delta),
          fixedCropArea: prop("fixedCropArea"),
          crop: context.get("crop"),
        })

        context.set("offset", nextOffset)
      },

      resizeViewport(params) {
        const { context, scope, send } = params
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        const newViewportRect = getBoundingRect(viewportEl)
        if (!isVisibleSize(newViewportRect)) return

        const oldViewportRect = context.get("viewportRect")
        context.set("viewportRect", newViewportRect)

        if (isSizeEqual(oldViewportRect, newViewportRect)) return

        // If crop isn't set yet, always try to set default crop
        if (!isVisibleSize(context.get("crop"))) {
          send({ type: "DEFAULT_CROP.SET", src: "viewport-resize" })
          return
        }

        // Only scale existing crop if oldViewportRect was valid
        if (!isVisibleSize(oldViewportRect)) return

        const scale = {
          x: newViewportRect.width / oldViewportRect.width,
          y: newViewportRect.height / oldViewportRect.height,
        }

        const state = getCropState(params)
        const offset = applyMatrix(scaleMatrix(scale.x, scale.y), state.offset)
        setCropState(
          params,
          clampToImage({ ...state, offset, crop: scaleRect(state.crop, scale) }, getCropConstraints(params)),
        )
      },

      resetToInitialState({ context, refs, send }) {
        // the fresh default crop shouldn't turn
        refs.set("rotation", context.initial("rotation"))
        refs.set("zoom", context.initial("zoom"))
        context.set("zoom", context.initial("zoom"))
        context.set("rotation", context.initial("rotation"))
        context.set("flip", context.initial("flip"))
        context.set("offset", ZERO_POINT)
        send({ type: "DEFAULT_CROP.SET", src: "reset" })
      },

      adjustCropAspectRatio(params) {
        const state = getCropState(params)
        const constraints = getCropConstraints(params)
        const { crop } = state

        const { aspectRatio } = constraints
        if (!aspectRatio || !isVisibleSize(crop)) return
        if (isAspectRatioEqual(crop.width / crop.height, aspectRatio)) return

        const bounds = getCropBounds(state, constraints)
        const size = scaleCropToRatio(crop, bounds, bounds, aspectRatio)
        const nextCrop = { ...centerOn(size, getCenterPoint(crop), bounds), ...size }

        setCropState(params, clampToImage({ ...state, crop: nextCrop }, constraints))
      },
    },

    effects: {
      trackImageSource({ scope, send }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        let imageEl = dom.getImageEl(scope)

        return imageObserver.observe(viewportEl, (records) => {
          const nextEl = dom.getImageEl(scope)
          const prevEl = imageEl
          imageEl = nextEl
          if (!nextEl) return

          const srcChanged = records.some((record) => record.type === "attributes" && record.target === nextEl)
          if (nextEl !== prevEl || srcChanged) send({ type: "IMAGE_SOURCE.CHANGE" })
        })
      },

      trackDrag({ scope, send, event }) {
        return trackDrag(scope.getDoc(), {
          startPoint: event.point,
          pointerId: event.pointerId,
          cancelOnEscape: true,
          onMove({ point, event }) {
            const target = getEventTarget<Element>(event)
            send({ type: "POINTER_MOVE", point, target, shiftKey: event.shiftKey, altKey: event.altKey })
          },
          onEnd({ cancelled }) {
            send({ type: cancelled ? "ESCAPE" : "POINTER_UP" })
          },
        })
      },

      trackViewportResize({ scope, send }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return
        return resizeObserverBorderBox.observe(viewportEl, () => {
          send({ type: "VIEWPORT.RESIZE", src: "resize" })
        })
      },

      trackWheelEvent({ scope, send }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        function onWheel(event: WheelEvent) {
          event.preventDefault()

          if (!viewportEl) return

          const rect = viewportEl.getBoundingClientRect()
          const point = {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
          }

          send({ type: "ZOOM.CHANGE", trigger: "wheel", delta: event.deltaY, point })
        }

        return addDomEvent(viewportEl, "wheel", onWheel, { passive: false })
      },

      trackTouchEvents({ scope, send }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        // scrolling moves the viewport without resizing it
        function getTouchPoints(event: TouchEvent) {
          const rect = viewportEl!.getBoundingClientRect()
          return Array.from(event.touches).map((touch) => ({
            x: touch.clientX - rect.left,
            y: touch.clientY - rect.top,
          }))
        }

        function onTouchStart(event: TouchEvent) {
          if (event.touches.length >= 2) {
            event.preventDefault()
            send({ type: "PINCH.START", touches: getTouchPoints(event) })
          }
        }

        function onTouchMove(event: TouchEvent) {
          if (event.touches.length >= 2) {
            event.preventDefault()
            send({ type: "PINCH.MOVE", touches: getTouchPoints(event) })
          }
        }

        function onTouchEnd(event: TouchEvent) {
          if (event.touches.length < 2) {
            send({ type: "PINCH.END" })
          }
        }

        return callAll(
          addDomEvent(viewportEl, "touchstart", onTouchStart, { passive: false }),
          addDomEvent(viewportEl, "touchmove", onTouchMove, { passive: false }),
          addDomEvent(viewportEl, "touchend", onTouchEnd),
        )
      },
    },
  },
})

const getBoundingRect = (el: Element): BoundingRect => {
  const rect = el.getBoundingClientRect()
  return {
    width: rect.width,
    height: rect.height,
    top: rect.top,
    left: rect.left,
    right: rect.right,
    bottom: rect.bottom,
  }
}

type MachineParams = Pick<Params<ImageCropperSchema>, "context" | "prop" | "refs">

const getCropState = ({ context, refs }: Pick<MachineParams, "context" | "refs">): CropState => ({
  viewportSize: context.get("viewportRect"),
  crop: context.get("crop"),
  zoom: refs.get("zoom"),
  rotation: context.get("rotation"),
  offset: context.get("offset"),
})

const getCropConstraints = ({ prop }: Pick<MachineParams, "prop">): CropConstraints => ({
  fixedCropArea: prop("fixedCropArea"),
  aspectRatio: resolveCropAspectRatio(prop("cropShape"), prop("aspectRatio")),
  minSize: { width: prop("minWidth"), height: prop("minHeight") },
  maxSize: { width: prop("maxWidth"), height: prop("maxHeight") },
})

// rotation and viewport size are inputs, so only the rest is written back
function setCropState({ context, refs }: Pick<MachineParams, "context" | "refs">, state: CropState) {
  refs.set("zoom", state.zoom)
  if (context.get("zoom") !== state.zoom) context.set("zoom", state.zoom)
  if (!isPointEqual(context.get("offset"), state.offset)) context.set("offset", state.offset)
  if (!isRectEqual(context.get("crop"), state.crop)) context.set("crop", state.crop)
}
