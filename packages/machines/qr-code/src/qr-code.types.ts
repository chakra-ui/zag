import type { EventObject, Machine, Service } from "@zag-js/core"
import type { DataUrlType } from "@zag-js/dom-query/image"
import type { CommonProperties, DirectionProperty, PropTypes } from "@zag-js/types"
import type {
  QrCodeGenerateOptions,
  QrCodeGenerateResult,
  QrCodePaths,
  QrCodeRect,
  QrCodeShapes,
} from "@zag-js/utils/qr-code"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export interface ValueChangeDetails {
  value: string
}

export type FinderMode = "merged" | "separate"

export interface ElementIds {
  root?: string | undefined
  frame?: string | undefined
  overlay?: string | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface QrCodeProps extends DirectionProperty, CommonProperties {
  /**
   * The controlled value to encode.
   */
  value?: string | undefined
  /**
   * The initial value to encode when rendered.
   * Use when you don't need to control the value of the qr code.
   */
  defaultValue?: string | undefined
  /**
   * The element ids.
   */
  ids?: ElementIds | undefined
  /**
   * The qr code encoding options.
   */
  encoding?: QrCodeGenerateOptions | undefined
  /**
   * Callback fired when the value changes.
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * The pixel size of the qr code.
   */
  pixelSize?: number | undefined
  /**
   * The shapes of the data modules and the corner markers.
   */
  shape?: QrCodeShapes | undefined
  /**
   * Where to draw the corner markers. `merged` draws them in the pattern; `separate` draws them in the
   * finder and finder dot parts, so they can be styled on their own.
   * @default "merged"
   */
  finderMode?: FinderMode | undefined
  /**
   * Whether to clear the modules under the overlay, so a logo doesn't sit on top of data.
   * Raise `encoding.ecc` to keep the code scannable.
   */
  excavate?: boolean | undefined
}

type PropsWithDefault = "pixelSize" | "defaultValue"

type Computed = Readonly<{
  encoded: QrCodeGenerateResult
  paths: QrCodePaths
}>

export interface QrCodeSchema {
  props: QrCodeProps
  defaultPropKey: PropsWithDefault
  context: {
    value: string
    /** The overlay's box as fractions of the frame */
    excavation: QrCodeRect | null
  }
  computed: Computed
  state: "idle"
  event: EventObject
  action: string
  effect: string
  guard: string
}

export type QrCodeService = Service<QrCodeSchema>

export type QrCodeMachine = Machine<QrCodeSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface DownloadTriggerProps {
  /**
   * The mime type of the image.
   */
  mimeType: DataUrlType
  /**
   * The quality of the image.
   */
  quality?: number | undefined
  /**
   * The name of the file.
   */
  fileName: string
}

export interface QrCodeApi<T extends PropTypes = PropTypes> {
  /**
   * The value to encode.
   */
  value: string
  /**
   * Set the value to encode.
   */
  setValue: (value: string) => void
  /**
   * Returns the data URL of the qr code. Includes the overlay when present.
   */
  getDataUrl: (type: DataUrlType, quality?: number) => Promise<string>

  getRootProps: () => T["element"]
  getFrameProps: () => T["svg"]
  getPatternProps: () => T["path"]
  getFinderProps: () => T["path"]
  getFinderDotProps: () => T["path"]
  getOverlayProps: () => T["element"]
  getDownloadTriggerProps: (props: DownloadTriggerProps) => T["button"]
}

export type { QrCodeGenerateOptions, QrCodeGenerateResult, QrCodeShape, QrCodeShapes } from "@zag-js/utils/qr-code"
