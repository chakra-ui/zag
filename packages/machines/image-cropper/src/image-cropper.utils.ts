import type { PropFn } from "@zag-js/core"
import type { Point, Rect, Size } from "@zag-js/types"
import {
  addPoints,
  applyMatrix,
  composeMatrix,
  containSize,
  createRect,
  getCenterPoint,
  getCropMatrix,
  isVisibleSize,
  getRectCorners,
  getTransformedBounds,
  invertMatrix,
  rotateMatrix,
  scaleMatrix,
  scaleSize,
  subtractPoints,
  toCssMatrix,
  translateMatrix,
  type Matrix,
  type RectInit,
} from "@zag-js/utils/geometry"
import { isBoolean } from "@zag-js/utils/guard"
import { centerOn, clampBetween, fitBox } from "@zag-js/utils/interaction"
import { clampValue, decrementValue, incrementValue, wrap } from "@zag-js/utils/number"
import type { CropSourcePoints, FlipState, ImageCropperProps, ImageCropperSchema } from "./image-cropper.types"

const { max, min, abs } = Math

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

  if (fixedCropArea && crop) {
    // exact at any angle in the image's own axes
    const viewportCenter = getViewportCenter(viewportSize)
    const cropCenter = getCenterPoint(crop)
    const imageCenter = addPoints(viewportCenter, offset)

    const local = applyMatrix(rotateMatrix(-rotation), subtractPoints(cropCenter, imageCenter))
    const turned = getTurnedSize(crop, rotation)
    const room = {
      x: max(0, (viewportSize.width * zoom - turned.width) / 2),
      y: max(0, (viewportSize.height * zoom - turned.height) / 2),
    }

    const clamped = clampBetween(local, { x: -room.x, y: -room.y }, room)
    const nextImageCenter = subtractPoints(cropCenter, applyMatrix(rotateMatrix(rotation), clamped))
    return subtractPoints(nextImageCenter, viewportCenter)
  }

  const aabb = scaleSize(getTurnedSize(viewportSize, rotation), zoom)
  const extraWidth = max(0, aabb.width - viewportSize.width)
  const extraHeight = max(0, aabb.height - viewportSize.height)

  const minPoint = { x: -extraWidth / 2, y: -extraHeight / 2 }
  const maxPoint = { x: extraWidth / 2, y: extraHeight / 2 }

  return clampBetween(offset, minPoint, maxPoint)
}

/** The least zoom at which the turned image still covers a fixed crop. */
export function getCoverZoom(crop: Size, viewportSize: Size, rotation: number): number {
  const turned = getTurnedSize(crop, rotation)
  return max(turned.width / viewportSize.width, turned.height / viewportSize.height)
}

/* -----------------------------------------------------------------------------
 * Crop bounds
 * ---------------------------------------------------------------------------*/

/** The part of the viewport the image covers; the whole viewport for a fixed crop. */
export function getCropBounds(state: ImageTransform, constraints: Pick<CropConstraints, "fixedCropArea">): RectInit {
  const { viewportSize, zoom, rotation, offset } = state
  if (constraints.fixedCropArea) return toRectBoundary(viewportSize)

  const image = scaleSize(getTurnedSize(viewportSize, rotation), zoom)
  const center = addPoints(getViewportCenter(viewportSize), offset)

  const x = max(0, center.x - image.width / 2)
  const y = max(0, center.y - image.height / 2)
  const right = min(viewportSize.width, center.x + image.width / 2)
  const bottom = min(viewportSize.height, center.y + image.height / 2)

  return { x, y, width: max(0, right - x), height: max(0, bottom - y) }
}

/** Keeps the crop's share of the bounds at a new ratio, so it doesn't shrink. */
export function scaleCropToRatio(crop: Size, fromBounds: Size, toBounds: Size, aspectRatio: number): Size {
  const fill = crop.width / containSize(crop.width / crop.height, fromBounds).width
  return scaleSize(containSize(aspectRatio, toBounds), min(1, fill))
}

/* -----------------------------------------------------------------------------
 * Crop state: the crop and the image under it, changed together
 * ---------------------------------------------------------------------------*/

/** How the image is zoomed, turned and panned in the viewport. */
export interface ImageTransform {
  viewportSize: Size
  zoom: number
  rotation: number
  offset: Point
}

/** The crop and the image under it. */
export interface CropState extends ImageTransform {
  crop: Rect
}

export interface CropConstraints {
  fixedCropArea: boolean
  aspectRatio: number | undefined
  minSize: Size
  maxSize: Size
}

/** The image covers a fixed crop, and a free crop stays on the image. */
export function clampToImage(state: CropState, constraints: CropConstraints): CropState {
  const { viewportSize, rotation } = state
  const { fixedCropArea } = constraints
  if (!isVisibleSize(viewportSize) || !isVisibleSize(state.crop)) return state

  const zoom = fixedCropArea ? max(state.zoom, getCoverZoom(state.crop, viewportSize, rotation)) : state.zoom
  const offset = clampOffset({ viewportSize, zoom, rotation, offset: state.offset, fixedCropArea, crop: state.crop })
  const next = { ...state, zoom, offset }

  if (fixedCropArea) return next
  return { ...next, crop: constrainCrop(state.crop, getCropBounds(next, constraints), constraints) }
}

/** Zooms about `anchor`, keeping the image point under it in place, then pans by `panDelta`. */
export function zoomAt(
  state: CropState,
  zoom: number,
  anchor: Point,
  panDelta: Point,
  constraints: CropConstraints,
): CropState {
  const ratio = zoom / state.zoom
  const origin = subtractPoints(anchor, getViewportCenter(state.viewportSize))
  const offset = addPoints(applyMatrix(scaleMatrix(ratio, ratio, origin), state.offset), panDelta)
  return clampToImage({ ...state, zoom, offset }, constraints)
}

/**
 * The state after the image turns by `delta` degrees to `state.rotation`.
 * The image turns about a fixed crop, keeping the same pixels under it; a free crop turns with the image.
 */
export function rotateBy(state: CropState, delta: number, constraints: CropConstraints): CropState {
  const { viewportSize, crop, offset } = state
  const viewportCenter = getViewportCenter(viewportSize)
  const imageCenter = addPoints(viewportCenter, offset)
  const cropCenter = getCenterPoint(crop)

  if (constraints.fixedCropArea) {
    const nextImageCenter = applyMatrix(rotateMatrix(delta, cropCenter), imageCenter)
    return clampToImage({ ...state, offset: subtractPoints(nextImageCenter, viewportCenter) }, constraints)
  }

  const clampedOffset = clampOffset({ ...state, offset })
  const fromBounds = getCropBounds(state, constraints)

  // the crop follows the image if clamping moves it
  const turnedCenter = applyMatrix(rotateMatrix(delta, imageCenter), cropCenter)
  const clampedCenter = addPoints(turnedCenter, subtractPoints(clampedOffset, offset))

  const quarterTurn = abs(wrap(delta, 180)) === 90
  let size: Size = quarterTurn ? { width: crop.height, height: crop.width } : crop
  if (quarterTurn && constraints.aspectRatio) {
    const clampedBounds = getCropBounds({ ...state, offset: clampedOffset }, constraints)
    size = scaleCropToRatio(crop, fromBounds, clampedBounds, constraints.aspectRatio)
  }

  // pan the image and crop together until the crop is in view, so it keeps its pixels
  const position = subtractPoints(clampedCenter, { x: size.width / 2, y: size.height / 2 })
  const pan = subtractPoints(centerOn(size, clampedCenter, toRectBoundary(viewportSize)), position)
  const nextOffset = clampOffset({ ...state, offset: addPoints(clampedOffset, pan) })
  const nextCenter = addPoints(clampedCenter, subtractPoints(nextOffset, clampedOffset))

  const toBounds = getCropBounds({ ...state, offset: nextOffset }, constraints)
  const nextCrop = { ...centerOn(size, nextCenter, toBounds), width: size.width, height: size.height }
  return clampToImage({ ...state, offset: nextOffset, crop: nextCrop }, constraints)
}

interface ZoomInput {
  zoom?: number | undefined
  delta?: number | undefined
  scale?: number | undefined
  trigger?: string | undefined
}

interface ZoomOptions {
  min: number
  max: number
  step: number
  sensitivity: number
}

/** The zoom a set, wheel, key or pinch input asks for, within the range, or `null` for none. */
export function getNextZoom(input: ZoomInput, current: number, options: ZoomOptions): number | null {
  const { step, sensitivity } = options
  const clampZoom = (zoom: number) => clampValue(zoom, options.min, options.max)

  if (typeof input.zoom === "number") return clampZoom(input.zoom)

  if (input.trigger === "touch" && typeof input.scale === "number") {
    const scale = clampValue(input.scale, 0.5, 2)
    return clampZoom(current * (sensitivity > 0 ? scale ** sensitivity : scale))
  }

  if (typeof input.delta === "number") {
    return clampZoom(input.delta < 0 ? incrementValue(current, step) : decrementValue(current, step))
  }

  return null
}

/* -----------------------------------------------------------------------------
 * Crop configuration
 * ---------------------------------------------------------------------------*/

export const resolveCropAspectRatio = (
  shape: ImageCropperProps["cropShape"],
  aspectRatio: ImageCropperProps["aspectRatio"],
) => (shape === "circle" ? 1 : aspectRatio)

/** The minimum gives way to smaller bounds. */
export function getCropLimits(constraints: CropConstraints, bounds: Size) {
  const { aspectRatio, minSize, maxSize } = constraints
  const largest = aspectRatio ? containSize(aspectRatio, bounds) : bounds
  return {
    minSize: { width: min(minSize.width, largest.width), height: min(minSize.height, largest.height) },
    maxSize,
  }
}

/** Fits a crop into the bounds, its size limits and the aspect ratio. */
export function constrainCrop(crop: RectInit, bounds: RectInit, constraints: CropConstraints): Rect {
  const { aspectRatio } = constraints
  return fitBox(crop, { boundary: bounds, ...getCropLimits(constraints, bounds), aspectRatio })
}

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

// the box a size takes up once turned
const getTurnedSize = (size: Size, rotation: number): Size => {
  const { width, height } = getTransformedBounds(rotateMatrix(rotation), { x: 0, y: 0, ...size })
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

export interface ImageLayout extends ImageTransformParams {
  imageRect: Rect
  naturalSize: Size
}

export interface CropExportParams extends ImageLayout {
  crop: Rect
}

export function getImageMatrix(params: ImageTransformParams): Matrix {
  const { zoom, offset, rotation, flip } = params
  const safeZoom = zoom > 0 ? zoom : 1
  return composeMatrix(
    translateMatrix(offset.x, offset.y),
    rotateMatrix(rotation),
    scaleMatrix(safeZoom * (flip.horizontal ? -1 : 1), safeZoom * (flip.vertical ? -1 : 1)),
  )
}

export function getImageTransformCss(params: ImageTransformParams): string {
  return toCssMatrix(getImageMatrix(params))
}

/** Maps the image's natural pixels to where they show in the viewport. */
export function getNaturalToViewportMatrix(params: ImageLayout): Matrix {
  const { imageRect } = params
  const natural = isVisibleSize(params.naturalSize) ? params.naturalSize : imageRect

  return composeMatrix(
    translateMatrix(imageRect.x + imageRect.width / 2, imageRect.y + imageRect.height / 2),
    getImageMatrix(params),
    scaleMatrix(imageRect.width / natural.width, imageRect.height / natural.height),
    translateMatrix(-natural.width / 2, -natural.height / 2),
  )
}

const getViewportToNaturalMatrix = (params: ImageLayout) =>
  invertMatrix(getNaturalToViewportMatrix(params)) ?? translateMatrix(0, 0)

/** The crop's corners in the image's natural pixels. */
export function getCropSourcePoints(params: CropExportParams): CropSourcePoints {
  const toNatural = getViewportToNaturalMatrix(params)
  const corners = getRectCorners(createRect(params.crop))

  return {
    topLeft: applyMatrix(toNatural, corners.topLeft),
    topRight: applyMatrix(toNatural, corners.topRight),
    bottomRight: applyMatrix(toNatural, corners.bottomRight),
    bottomLeft: applyMatrix(toNatural, corners.bottomLeft),
  }
}

/**
 * The crop in the image's own pixels, measured after the image is flipped and then rotated,
 * so it stays an exact rectangle under any rotation.
 */
export function getCropRect(params: CropExportParams): Rect {
  const { naturalSize, imageRect, rotation, flip } = params
  const natural = isVisibleSize(naturalSize) ? naturalSize : imageRect
  const toCrop = getCropMatrix(natural, { rotation, flipX: flip.horizontal, flipY: flip.vertical })
  return getTransformedBounds(composeMatrix(toCrop, getViewportToNaturalMatrix(params)), params.crop)
}
