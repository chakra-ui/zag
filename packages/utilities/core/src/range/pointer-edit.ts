import { drawRange, moveRange, resizeRange } from "./edit"
import type { RangeResult, RangeRules, RangeValue } from "./types"

/**
 * - `move`: the range follows the pointer, keeping its size
 * - `resize-start` and `resize-end`: one edge follows the pointer
 * - `draw`: a new range runs from where the press started to the pointer
 */
export type RangeEditType = "move" | "resize-start" | "resize-end" | "draw"

export interface RangeEditOptions {
  type: RangeEditType
  /** The range before the edit. Ignored by `draw`. */
  range?: RangeValue | undefined
  /** The value under the pointer when the press started */
  value: number
}

export interface RangeEdit {
  type: RangeEditType
  /** The range for the value under the pointer now */
  update(value: number, rules?: RangeRules & { size?: number | undefined }): RangeResult
}

/**
 * Starts a pointer edit of a range. It keeps where the range was grabbed, so the range
 * doesn't jump to put its edge under the pointer.
 */
export function createRangeEdit(options: RangeEditOptions): RangeEdit {
  const { type, value } = options
  const range = options.range ?? { start: value, end: value }

  switch (type) {
    case "move": {
      const grab = value - range.start
      return { type, update: (next, rules) => moveRange(range, next - grab, rules) }
    }
    case "resize-start": {
      const grab = value - range.start
      return { type, update: (next, rules) => resizeRange(range, "start", next - grab, rules) }
    }
    case "resize-end": {
      const grab = value - range.end
      return { type, update: (next, rules) => resizeRange(range, "end", next - grab, rules) }
    }
    case "draw":
      return { type, update: (next, rules) => drawRange(value, next, rules) }
  }
}
