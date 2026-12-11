import type { EventObject, Service, Machine } from "@zag-js/core"
import type { CommonProperties, DirectionProperty, Point, PropTypes, Rect, Size } from "@zag-js/types"

import type { BoxEdit, HandlePlacement } from "@zag-js/utils/interaction"
import type { CropState } from "./image-cropper.utils"

export type { HandlePlacement }

export interface BoundingRect {
  width: number
  height: number
  top: number
  left: number
  right: number
  bottom: number
}

export interface ZoomChangeDetails {
  zoom: number
}

export interface RotationChangeDetails {
  rotation: number
}

export interface FlipState {
  horizontal: boolean
  vertical: boolean
}

export interface FlipChangeDetails {
  flip: FlipState
}

export interface CropChangeDetails {
  crop: Rect
}

export interface PreviewDescriptionDetails {
  zoom: number | null
  rotation: number | null
  crop: Rect
}

export interface SelectionLabelDetails {
  shape: "rectangle" | "circle"
}

export interface SelectionValueTextDetails extends Rect {
  shape: "rectangle" | "circle"
}

export interface IntlTranslations {
  rootLabel?: string | undefined
  rootRoleDescription?: string | undefined
  previewLoading?: string | undefined
  previewError?: string | undefined
  previewDescription?: ((details: PreviewDescriptionDetails) => string) | undefined
  selectionLabel?: ((details: SelectionLabelDetails) => string) | undefined
  selectionRoleDescription?: string | undefined
  selectionInstructions?: string | undefined
  selectionValueText?: ((details: SelectionValueTextDetails) => string) | undefined
}

export interface ElementIds {
  root?: string | undefined
  viewport?: string | undefined
  image?: string | undefined
  selection?: string | undefined
  handle?: ((position: string) => string) | undefined
}

export interface ImageCropperProps extends DirectionProperty, CommonProperties {
  /**
   * The ids of the image cropper elements
   */
  ids?: ElementIds | undefined
  /**
   * Specifies the localized strings that identify accessibility elements and their states.
   */
  translations?: IntlTranslations | undefined
  /**
   * The initial rectangle of the crop area.
   * If not provided, a smart default will be computed based on viewport size and aspect ratio.
   */
  defaultCrop?: Rect | undefined
  /**
   * The minimum width of the crop area
   * @default 40
   */
  minWidth?: number | undefined
  /**
   * The minimum height of the crop area
   * @default 40
   */
  minHeight?: number | undefined
  /**
   * The maximum width of the crop area
   * @default Infinity
   */
  maxWidth?: number | undefined
  /**
   * The maximum height of the crop area
   * @default Infinity
   */
  maxHeight?: number | undefined
  /**
   * The aspect ratio to maintain for the crop area (width / height).
   * For example, an aspect ratio of 16 / 9 will maintain a width to height ratio of 16:9.
   * If not provided, the crop area can be freely resized.
   */
  aspectRatio?: number | undefined
  /**
   * The shape of the crop area.
   * @default "rectangle"
   */
  cropShape?: "rectangle" | "circle" | undefined
  /**
   * The controlled zoom level of the image.
   */
  zoom?: number | undefined
  /**
   * The controlled rotation of the image in degrees, from 0 up to 360.
   */
  rotation?: number | undefined
  /**
   * The controlled flip state of the image.
   */
  flip?: FlipState | undefined
  /**
   * The initial zoom factor to apply to the image.
   * @default 1
   */
  defaultZoom?: number | undefined
  /**
   * The initial rotation to apply to the image in degrees.
   * @default 0
   */
  defaultRotation?: number | undefined
  /**
   * The initial flip state to apply to the image.
   * @default { horizontal: false, vertical: false }
   */
  defaultFlip?: FlipState | undefined
  /**
   * The amount of zoom applied per wheel step.
   * @default 0.1
   */
  zoomStep?: number | undefined
  /**
   * Controls how responsive pinch-to-zoom is.
   * @default 2
   */
  zoomSensitivity?: number | undefined
  /**
   * The minimum zoom factor allowed.
   * @default 1
   */
  minZoom?: number | undefined
  /**
   * The maximum zoom factor allowed.
   * @default 5
   */
  maxZoom?: number | undefined
  /**
   * The base nudge step for keyboard arrow keys (in pixels).
   * @default 1
   */
  nudgeStep?: number | undefined
  /**
   * The nudge step when Shift key is held (in pixels).
   * @default 10
   */
  nudgeStepShift?: number | undefined
  /**
   * The nudge step when Ctrl/Cmd key is held (in pixels).
   * @default 50
   */
  nudgeStepCtrl?: number | undefined
  /**
   * Callback fired when the zoom level changes.
   */
  onZoomChange?: ((details: ZoomChangeDetails) => void) | undefined
  /**
   * Callback fired when the rotation changes.
   */
  onRotationChange?: ((details: RotationChangeDetails) => void) | undefined
  /**
   * Callback fired when the flip state changes.
   */
  onFlipChange?: ((details: FlipChangeDetails) => void) | undefined
  /**
   * Callback fired when the crop area changes.
   */
  onCropChange?: ((details: CropChangeDetails) => void) | undefined
  /**
   * Whether the crop area is fixed in size and position.
   * @default false
   */
  fixedCropArea?: boolean | undefined
}

type PropsWithDefault =
  | "minWidth"
  | "minHeight"
  | "defaultZoom"
  | "defaultRotation"
  | "defaultFlip"
  | "zoomStep"
  | "zoomSensitivity"
  | "minZoom"
  | "maxZoom"
  | "maxWidth"
  | "maxHeight"
  | "fixedCropArea"
  | "cropShape"
  | "nudgeStep"
  | "nudgeStepShift"
  | "nudgeStepCtrl"

export interface ImageCropperSchema {
  state: "idle" | "dragging" | "panning"
  props: ImageCropperProps
  defaultPropKey: PropsWithDefault
  context: {
    naturalSize: Size
    imageStatus: ImageStatus
    crop: Rect
    pointerStart: Point | null
    handlePlacement: HandlePlacement | null
    shiftLockRatio: number | null
    pinchDistance: number | null
    pinchMidpoint: Point | null
    zoom: number
    zoomUndo: CropState | null
    rotation: number
    flip: FlipState
    offset: Point
    offsetStart: Point | null
    viewportRect: BoundingRect
  }
  computed: {
    isImageReady: boolean
    isMeasured: boolean
  }
  refs: {
    edit: BoxEdit | null
    rotation: number
    zoom: number
  }
  event: EventObject
  action: string
  guard: string
  effect: string
}

export type ImageCropperService = Service<ImageCropperSchema>

export type ImageCropperMachine = Machine<ImageCropperSchema>

export interface RootState {
  /**
   * Whether the crop area is fixed in size and position
   */
  fixed: boolean
  /**
   * The shape of the crop area
   */
  shape: "rectangle" | "circle"
  /**
   * Whether a pinch gesture is active
   */
  pinch: boolean
  /**
   * Whether the crop area is currently being dragged
   */
  dragging: boolean
  /**
   * Whether the image is currently being panned
   */
  panning: boolean
}

export type ImageStatus = "loading" | "loaded" | "error"

export interface ImageState {
  /**
   * Whether the image has loaded and is ready to display
   */
  ready: boolean
  /**
   * Whether the image failed to load
   */
  error: boolean
  /**
   * Whether the image is flipped horizontally
   */
  flipHorizontal: boolean
  /**
   * Whether the image is flipped vertically
   */
  flipVertical: boolean
}

export interface SelectionState {
  /**
   * Whether the crop area is fixed in size and position
   */
  disabled: boolean
  /**
   * The shape of the crop area
   */
  shape: "rectangle" | "circle"
  /**
   * Whether the selection has been measured and is ready to display
   */
  measured: boolean
  /**
   * Whether the crop area is currently being dragged
   */
  dragging: boolean
  /**
   * Whether the image is currently being panned
   */
  panning: boolean
}

export interface HandleProps {
  /**
   * The placement of the handle
   */
  placement: HandlePlacement
}

export interface GridProps {
  /**
   * The axis of the grid lines to display
   */
  axis: "horizontal" | "vertical"
}

export interface CropSourcePoints {
  topLeft: Point
  topRight: Point
  bottomRight: Point
  bottomLeft: Point
}

export interface CropData {
  /**
   * The left edge of the crop in natural image pixels, measured after the image is
   * flipped and then rotated. Pass the crop data to `cropImage` to crop the original file.
   */
  x: number
  /**
   * The top edge of the crop in natural image pixels, after flip and rotation
   */
  y: number
  /**
   * The width of the crop in natural image pixels
   */
  width: number
  /**
   * The height of the crop in natural image pixels
   */
  height: number
  /**
   * Natural image points corresponding to each corner of the crop.
   */
  corners: CropSourcePoints
  /**
   * Output size at the image's natural resolution before export limits.
   */
  outputSize: Size
  /**
   * The rotation of the preview image in degrees when the crop was taken
   */
  rotation: number
  /**
   * Whether the preview image was flipped horizontally when the crop was taken
   */
  flipX: boolean
  /**
   * Whether the preview image was flipped vertically when the crop was taken
   */
  flipY: boolean
}

export interface GetCroppedImageOptions {
  /**
   * The output format of the cropped image.
   * @default "image/png"
   */
  type?: string | undefined
  /**
   * The quality of the output image (0-1) for lossy formats like JPEG.
   * @default 1
   */
  quality?: number | undefined
  /**
   * Maximum output dimensions. The image is scaled down proportionally.
   * When omitted, the crop is exported at natural resolution.
   */
  maxSize?: Size | undefined
  /**
   * Whether to return a Blob or a data URL.
   * @default "blob"
   */
  output?: "blob" | "dataUrl" | undefined
}

export interface ImageCropperApi<T extends PropTypes = PropTypes> {
  /**
   * The current zoom level of the image.
   */
  zoom: number
  /**
   * The current rotation of the image in degrees.
   */
  rotation: number
  /**
   * The current flip state of the image.
   */
  flip: FlipState
  /**
   * The current crop area rectangle in viewport coordinates.
   */
  crop: Rect
  /**
   * The current offset (pan position) of the image.
   */
  offset: Point
  /**
   * The natural (original) size of the image.
   */
  naturalSize: Size
  /**
   * The viewport rectangle dimensions and position.
   */
  viewportRect: BoundingRect
  /**
   * Whether the crop area is currently being dragged.
   */
  dragging: boolean
  /**
   * Whether the image is currently being panned.
   */
  panning: boolean
  /**
   * Function to set the zoom level of the image.
   */
  setZoom: (zoom: number) => void
  /**
   * Function to zoom the image by a relative amount.
   * @example zoomBy(0.1) // Zoom in by 10%
   * @example zoomBy(-0.1) // Zoom out by 10%
   */
  zoomBy: (delta: number) => void
  /**
   * Function to set the rotation of the image.
   */
  setRotation: (rotation: number) => void
  /**
   * Function to rotate the image by a relative amount in degrees.
   * @example rotateBy(90) // Rotate 90 degrees clockwise
   * @example rotateBy(-90) // Rotate 90 degrees counter-clockwise
   */
  rotateBy: (degrees: number) => void
  /**
   * Function to set the flip state of the image.
   */
  setFlip: (flip: Partial<FlipState>) => void
  /**
   * Function to flip the image horizontally. Pass a boolean to set explicitly or omit to toggle.
   */
  flipHorizontally: (value?: boolean) => void
  /**
   * Function to flip the image vertically. Pass a boolean to set explicitly or omit to toggle.
   */
  flipVertically: (value?: boolean) => void
  /**
   * Function to resize the crop area from a handle programmatically.
   */
  resize: (handlePlacement: HandlePlacement, delta: number) => void
  /**
   * Function to set the crop area in viewport coordinates, constrained like `defaultCrop`
   * (min/max size, aspect ratio and viewport bounds). Zoom, rotation, flip and pan are kept.
   * Does nothing when `fixedCropArea` is set or before the viewport is measured.
   */
  setCrop: (crop: Rect) => void
  /**
   * Function to reset the cropper to its initial state.
   */
  reset: () => void
  /**
   * Function to get the cropped image with all transformations applied.
   * Returns a Promise that resolves to either a Blob or data URL.
   */
  getCroppedImage: (options?: GetCroppedImageOptions) => Promise<Blob | string | null>
  /**
   * Function to get the crop geometry in natural image pixels.
   * The rect is axis-aligned; `corners` preserves the exact source quad.
   */
  getCropData: () => CropData

  /**
   * Returns the state of the root
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getViewportProps: () => T["element"]
  /**
   * Returns the state of the image
   */
  getImageState: () => ImageState
  getImageProps: () => T["img"]
  /**
   * Returns the state of the selection
   */
  getSelectionState: () => SelectionState
  getSelectionProps: () => T["element"]
  getHandleProps: (props: HandleProps) => T["element"]
  getGridProps: (props: GridProps) => T["element"]
}
