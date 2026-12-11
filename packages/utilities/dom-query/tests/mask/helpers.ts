import { applyMaskEdit, conformMask } from "../../src/mask/edit"
import type { Mask, MaskResult } from "../../src/mask/types"

/*
 * Texts are written with the selection inside them: `|` is the caret, `[` and `]` a selected range.
 * `"(555) 12|3"` has the caret after the 2; `"(5[55]) 123"` has `55` selected.
 */

interface Selection {
  value: string
  start: number
  end: number
}

export function parse(text: string): Selection {
  const caret = text.indexOf("|")
  if (caret !== -1) {
    const value = text.slice(0, caret) + text.slice(caret + 1)
    return { value, start: caret, end: caret }
  }

  const start = text.indexOf("[")
  const end = text.indexOf("]")
  if (start !== -1 && end !== -1) {
    const value = text.slice(0, start) + text.slice(start + 1, end) + text.slice(end + 1)
    return { value, start, end: end - 1 }
  }

  return { value: text, start: text.length, end: text.length }
}

export function show(result: { value: string; caret: number }) {
  return result.value.slice(0, result.caret) + "|" + result.value.slice(result.caret)
}

/** Runs one edit and returns the whole result */
export function edit(mask: Mask, text: string, inputType: string, data?: string): MaskResult {
  const { value, start, end } = parse(text)
  const result = applyMaskEdit(mask, { value, selectionStart: start, selectionEnd: end, inputType, data })
  if (!result) throw new Error(`The mask doesn't handle "${inputType}"`)
  return result
}

/** Types `chars` one at a time from `text` (empty by default), and returns the text with its caret */
export function type(mask: Mask, chars: string, text = "|") {
  let current = text
  for (const char of chars) {
    current = show(edit(mask, current, "insertText", char))
  }
  return current
}

export function paste(mask: Mask, text: string, data: string) {
  return show(edit(mask, text, "insertFromPaste", data))
}

export function backspace(mask: Mask, text: string) {
  return show(edit(mask, text, "deleteContentBackward"))
}

export function del(mask: Mask, text: string) {
  return show(edit(mask, text, "deleteContentForward"))
}

/** Formats text the mask didn't write, like autofill, keeping the caret */
export function conform(mask: Mask, text: string) {
  const { value, start } = parse(text)
  return show(conformMask(mask, value, start))
}

export function rawOf(mask: Mask, chars: string) {
  return mask.clean(parse(type(mask, chars)).value).raw
}
