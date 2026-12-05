import type { PropFn } from "@zag-js/core"
import type { Point, Rect, Size } from "@zag-js/types"
import {
  applyMatrix,
  composeMatrix,
  containSize,
  getCenterPoint,
  getCropMatrix,
  getPointsBounds,
  getTransformedBounds,
  invertMatrix,
  rotateMatrix,
  scaleMatrix,
  scaleSize,
  toCssMatrix,
  translateMatrix,
  type Matrix,
  type RectInit,
} from "@zag-js/utils/geometry"
import { isBoolean } from "@zag-js/utils/guard"
import { clampBetween, fitBox } from "@zag-js/utils/interaction"
import type { CropSourcePoints, FlipState, ImageCropperProps, ImageCropperSchema } from "./image-cropper.types"

const { max, abs } = Math

export const isValidRect = (rect: Rect): boolean => [rect.x, rect.y, rect.width, rect.height].every(Number.isFinite)

export const getViewportCenter = (size: Size): Point => getCenterPoint({ x: 0, y: 0, ...size })

/* -----------------------------------------------------------------------------
 * Constants
 * ---------------------------------------------------------------------------*/

const ASPECT_RATIO_TOLERANCE = 0.001
export const MIN_PINCH_DISTANCE = 1

export const isAspectRatioEqual = (a: number, b: number): boolean => {
  return abs(a - b) < ASPECT_RATIO_TOLERANCE
}

export const toRectBoundary = (size: Size): RectInit => ({ x: 0, y: 0, width: size.width, height: size.height })

export function constrainCrop(
  rect: Rect,
  viewportRect: Size,
  minSize: Size,
  maxSize: Size,
  aspectRatio?: number,
): Rect {
  return fitBox(rect, { boundary: toRectBoundary(viewportRect), minSize, maxSize, aspectRatio })
}

export function constrainCropSize(
  rect: Rect,
  viewportRect: Size,
  minSize: Size,
  maxSize: Size,
  aspectRatio?: number,
): Size {
  const { width, height } = constrainCrop(rect, viewportRect, minSize, maxSize, aspectRatio)
  return { width, height }
}

/* -----------------------------------------------------------------------------
 * Offset clamping
 * ---------------------------------------------------------------------------*/

interface ClampOffsetParams {
  zoom: number
  rotation: number
  viewportSize: Size
  offset: Point
  fixedCropArea?: boolean
  crop?: Rect
}

export function clampOffset(params: ClampOffsetParams): Point {
  const { zoom, rotation, viewportSize, offset, fixedCropArea, crop } = params

  const aabb = getImageBounds(viewportSize, zoom, rotation)

  if (fixedCropArea && crop) {
    const center = getViewportCenter(viewportSize)

    const cropRight = crop.x + crop.width
    const cropBottom = crop.y + crop.height

    const minPoint = {
      x: cropRight - center.x - aabb.width / 2,
      y: cropBottom - center.y - aabb.height / 2,
    }

    const maxPoint = {
      x: crop.x - center.x + aabb.width / 2,
      y: crop.y - center.y + aabb.height / 2,
    }

    return clampBetween(offset, minPoint, maxPoint)
  }

  const extraWidth = max(0, aabb.width - viewportSize.width)
  const extraHeight = max(0, aabb.height - viewportSize.height)

  const minPoint = { x: -extraWidth / 2, y: -extraHeight / 2 }
  const maxPoint = { x: extraWidth / 2, y: extraHeight / 2 }

  return clampBetween(offset, minPoint, maxPoint)
}

/* -----------------------------------------------------------------------------
 * Crop configuration
 * ---------------------------------------------------------------------------*/

export const resolveCropAspectRatio = (
  shape: ImageCropperProps["cropShape"],
  aspectRatio: ImageCropperProps["aspectRatio"],
) => (shape === "circle" ? 1 : aspectRatio)

export const getCropSizeLimits = (prop: PropFn<ImageCropperSchema>) => ({
  minSize: { width: prop("minWidth"), height: prop("minHeight") },
  maxSize: { width: prop("maxWidth"), height: prop("maxHeight") },
})

export const getNudgeStep = (
  prop: PropFn<ImageCropperSchema>,
  modifiers: { shiftKey?: boolean; ctrlKey?: boolean; metaKey?: boolean },
) => {
  if (modifiers.ctrlKey || modifiers.metaKey) return prop("nudgeStepCtrl")
  if (modifiers.shiftKey) return prop("nudgeStepShift")
  return prop("nudgeStep")
}

const DEFAULT_VIEWPORT_FILL = 0.8

export const computeDefaultCropDimensions = (
  viewportRect: Size,
  aspectRatio: number | undefined,
  fixedCropArea: boolean,
): Size => {
  const ratio = typeof aspectRatio === "number" && aspectRatio > 0 ? aspectRatio : undefined
  if (fixedCropArea) return containSize(ratio ?? 1, viewportRect)
  const target = scaleSize(viewportRect, DEFAULT_VIEWPORT_FILL)
  return ratio ? containSize(ratio, target) : target
}

/* -----------------------------------------------------------------------------
 * Flip state
 * ---------------------------------------------------------------------------*/

export const normalizeFlipState = (nextFlip: Partial<FlipState> | undefined, currentFlip: FlipState): FlipState => {
  if (!nextFlip) return currentFlip
  return {
    horizontal: isBoolean(nextFlip.horizontal) ? nextFlip.horizontal : currentFlip.horizontal,
    vertical: isBoolean(nextFlip.vertical) ? nextFlip.vertical : currentFlip.vertical,
  }
}

export const isEqualFlip = (a: FlipState, b: FlipState): boolean => {
  return a.horizontal === b.horizontal && a.vertical === b.vertical
}

// the zoomed image's box after rotation
const getImageBounds = (size: Size, zoom: number, rotation: number): Size => {
  const { width, height } = getTransformedBounds(composeMatrix(rotateMatrix(rotation), scaleMatrix(zoom)), {
    x: 0,
    y: 0,
    ...size,
  })
  return { width, height }
}

/* -----------------------------------------------------------------------------
 * Image transform and export
 * ---------------------------------------------------------------------------*/

interface ImageTransformParams {
  zoom: number
  offset: Point
  rotation: number
  flip: FlipState
}

export interface CropExportParams extends ImageTransformParams {
  crop: Rect
  imageRect: Rect
  naturalSize: Size
}

interface ViewportToNaturalParams extends ImageTransformParams {
  point: Point
  imageRect: Rect
  naturalSize: Size
}

export function getImageTransform(params: ImageTransformParams): Matrix {
  const { zoom, offset, rotation, flip } = params
  const safeZoom = zoom > 0 ? zoom : 1
  return composeMatrix(
    translateMatrix(offset.x, offset.y),
    rotateMatrix(rotation),
    scaleMatrix(safeZoom * (flip.horizontal ? -1 : 1), safeZoom * (flip.vertical ? -1 : 1)),
  )
}

export function getImageTransformCss(params: ImageTransformParams): string {
  return toCssMatrix(getImageTransform(params))
}

export function getNaturalToViewportMatrix(params: Omit<CropExportParams, "crop">): Matrix {
  const { imageRect, naturalSize } = params
  const imageWidth = imageRect.width > 0 ? imageRect.width : naturalSize.width || 1
  const imageHeight = imageRect.height > 0 ? imageRect.height : naturalSize.height || 1
  const naturalWidth = naturalSize.width || imageWidth
  const naturalHeight = naturalSize.height || imageHeight

  return composeMatrix(
    translateMatrix(imageRect.x + imageWidth / 2, imageRect.y + imageHeight / 2),
    getImageTransform(params),
    scaleMatrix(imageWidth / naturalWidth, imageHeight / naturalHeight),
    translateMatrix(-naturalWidth / 2, -naturalHeight / 2),
  )
}

export function viewportToNaturalPoint(params: ViewportToNaturalParams): Point {
  const viewportToNatural = invertMatrix(getNaturalToViewportMatrix(params))
  return viewportToNatural ? applyMatrix(viewportToNatural, params.point) : params.point
}

export function getCropSourcePoints(params: CropExportParams): CropSourcePoints {
  const { crop } = params
  const map = (point: Point) => viewportToNaturalPoint({ ...params, point })

  return {
    topLeft: map({ x: crop.x, y: crop.y }),
    topRight: map({ x: crop.x + crop.width, y: crop.y }),
    bottomRight: map({ x: crop.x + crop.width, y: crop.y + crop.height }),
    bottomLeft: map({ x: crop.x, y: crop.y + crop.height }),
  }
}

/**
 * The crop in the image's own pixels, measured after the image is flipped and then rotated,
 * so it stays an exact rectangle under any rotation.
 */
export function getCropRect(params: CropExportParams): Rect {
  const { naturalSize, imageRect, rotation, flip } = params
  const width = naturalSize.width || imageRect.width
  const height = naturalSize.height || imageRect.height
  const toCrop = getCropMatrix({ width, height }, { rotation, flipX: flip.horizontal, flipY: flip.vertical })

  const corners = Object.values(getCropSourcePoints(params))
  return getPointsBounds(corners.map((point) => applyMatrix(toCrop, point)))
}
