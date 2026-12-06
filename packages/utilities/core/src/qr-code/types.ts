/** Text, or bytes encoded as-is */
export type QrCodeGenerateData = string | Readonly<Array<number>>

export interface QrCodeGenerateOptions {
  /**
   * Error correction level: how much of the code can be damaged and still scan.
   * `L` 7%, `M` 15%, `Q` 25%, `H` 30%.
   * @default "L"
   */
  ecc?: "L" | "M" | "Q" | "H" | undefined
  /**
   * Mask pattern, 0 to 7. `-1` picks the one that scans best.
   * @default -1
   */
  maskPattern?: number | undefined
  /** Raise the error correction level as far as the chosen version allows. */
  boostEcc?: boolean | undefined
  /**
   * Smallest version to use, 1 to 40.
   * @default 1
   */
  minVersion?: number | undefined
  /**
   * Largest version to use, 1 to 40.
   * @default 40
   */
  maxVersion?: number | undefined
  /**
   * Light modules around the code (the quiet zone).
   * @default 1
   */
  border?: number | undefined
  /** Swap dark and light modules. */
  invert?: boolean | undefined
}

export const QrCodeDataType = {
  Border: -1,
  Data: 0,
  Function: 1,
  Position: 2,
  Timing: 3,
  Alignment: 4,
} as const

export type QrCodeDataType = (typeof QrCodeDataType)[keyof typeof QrCodeDataType]

export interface QrCodeGenerateResult {
  /** QR version, 1 to 40 */
  version: number
  /** Modules per side, border included */
  size: number
  /** Mask pattern used */
  maskPattern: number
  /** `true` for dark modules, indexed `[row][column]` */
  data: boolean[][]
  /** What each module belongs to, indexed `[row][column]` */
  types: QrCodeDataType[][]
}

export type QrCodeShape = "square" | "rounded" | "circle"

export interface QrCodeShapes {
  /**
   * Shape of the data modules. `circle` draws dots.
   * @default "square"
   */
  pattern?: QrCodeShape | undefined
  /**
   * Shape of the outer square of each corner marker.
   * @default "square"
   */
  finder?: QrCodeShape | undefined
  /**
   * Shape of the dot inside each corner marker.
   * @default "square"
   */
  finderDot?: QrCodeShape | undefined
}

/** A box in module units, measured from the top-left of the code including its border */
export interface QrCodeRect {
  x: number
  y: number
  width: number
  height: number
}

export interface QrCodePathOptions {
  shape?: QrCodeShapes | undefined
  /**
   * The `border` the code was encoded with.
   * @default 1
   */
  border?: number | undefined
  /** Whether the code was encoded with `invert`. Inverted codes draw everything in `pattern`. */
  invert?: boolean | undefined
  /** Modules to leave out of `pattern`, like the area under a logo. */
  excavation?: QrCodeRect | null | undefined
}

export interface QrCodePaths {
  /** Data, timing and alignment modules */
  pattern: string
  /** The 7x7 rings of the three corner markers */
  finder: string
  /** The 3x3 dots inside the corner markers */
  finderDot: string
}
