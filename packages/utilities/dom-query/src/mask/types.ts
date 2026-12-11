export interface MaskCleanResult {
  /** The characters the mask accepts, in order */
  raw: string
  /** The characters it refused. Formatting characters it skips aren't counted */
  rejected: string
  /** Literals typed after the last raw character, kept so the keystroke shows (`+7` before any digit) */
  tail?: string | undefined
}

export interface MaskFormatResult {
  /** The formatted text */
  value: string
  /** `positions[i]` is where raw character `i` sits in `value` */
  positions: number[]
}

export interface MaskPrepareDetails {
  /** The `inputType` of the edit */
  inputType: string
  /** The text the insert goes into, without the selection it replaces */
  text: string
  /** Whether the edit replaces the whole text, like a paste over a select-all */
  replacesAll: boolean
}

/**
 * A mask from `createPatternMask` or `createNumberMask`. Its members are internal and may change, so build masks
 * with those functions rather than by hand.
 */
export interface Mask {
  /** Keeps the characters the mask accepts, in order */
  clean(text: string): MaskCleanResult
  /** Formats a raw value, as `clean` returns it */
  format(raw: string): MaskFormatResult
  /** Whether the raw value fills the mask */
  isComplete(raw: string): boolean
  /** Maps inserted text before it's applied, like a `.` key to the locale's `,` */
  prepare?(data: string, details: MaskPrepareDetails): string
  /** Tidies a raw value once editing ends, like dropping leading zeros */
  finish?(raw: string): string
}

export interface MaskEdit {
  /** The text before the edit */
  value: string
  selectionStart: number
  selectionEnd: number
  /** The `inputType` of the `beforeinput` event */
  inputType: string
  /** The text the edit inserts */
  data?: string | null | undefined
}

export interface MaskResult {
  /** The formatted text */
  value: string
  /** The raw value, as `clean` returns it */
  rawValue: string
  /** Where the caret goes in `value` */
  caret: number
  /** Whether the raw value fills the mask */
  complete: boolean
  /** The characters the mask refused */
  rejected: string
}
