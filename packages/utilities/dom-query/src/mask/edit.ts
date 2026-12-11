import type { Mask, MaskEdit, MaskResult } from "./types"

interface SettleOptions {
  deleting?: boolean | undefined
}

interface EditedText {
  text: string
  caret: number
}

// Edits whose range is the selection. Drops, drag deletes, autocorrect and IME text name their own range: the
// browser applies those and the result is conformed after
const INSERT_TYPES = new Set(["insertText", "insertFromPaste", "insertFromPasteAsQuotation", "insertFromYank"])

// No mask holds more; a huge paste would otherwise freeze the page while it's read
const MAX_INSERT_LENGTH = 1024

/**
 * Applies a `beforeinput` edit to masked text, as the browser would, then formats the result and places the
 * caret by the same raw characters. Returns `undefined` for an edit the browser should make itself.
 */
export function applyMaskEdit(mask: Mask, edit: MaskEdit): MaskResult | undefined {
  if (INSERT_TYPES.has(edit.inputType)) return applyInsert(mask, edit)
  if (edit.inputType.startsWith("delete") && edit.inputType !== "deleteByDrag") return applyDelete(mask, edit)
}

/**
 * Formats text the mask didn't write (autofill, a script, undo), keeping the caret after the same raw characters.
 */
export function conformMask(mask: Mask, text: string, caret: number = text.length): MaskResult {
  return settle(mask, text, caret)
}

/**
 * Formats text once editing ends, on blur: tidies what was left mid-edit, like leading zeros or a lone minus.
 */
export function finishMask(mask: Mask, text: string): MaskResult {
  const { raw } = mask.clean(text)
  const finished = mask.finish?.(raw) ?? raw
  const { value } = mask.format(finished)

  return { value, rawValue: finished, caret: value.length, complete: mask.isComplete(finished), rejected: "" }
}

/** Formats a raw value, as `clean` returns it, for a value set from outside the input */
export function formatMask(mask: Mask, raw: string) {
  return mask.format(raw).value
}

/* -----------------------------------------------------------------------------
 * Results
 * -----------------------------------------------------------------------------*/

/**
 * Formats edited text and places the caret. It stays where it is when the text before it didn't change, and
 * otherwise goes right after the same raw characters. A deletion drops the literals it left at the end.
 */
function settle(mask: Mask, text: string, caret: number, options: SettleOptions = {}): MaskResult {
  const { raw, rejected, tail = "" } = mask.clean(text)
  const formatted = mask.format(raw)
  const shownTail = options.deleting ? "" : tail
  const value = formatted.value + shownTail

  const textBefore = text.slice(0, caret)
  const rawBefore = Math.min(mask.clean(textBefore).raw.length, raw.length)

  let position: number
  if (shownTail && rawBefore === raw.length) position = value.length
  else if (caret > 0 && value.startsWith(textBefore)) position = caret
  else position = getCaretAfter(formatted.positions, rawBefore, value.length)

  return { value, rawValue: raw, caret: position, complete: mask.isComplete(raw), rejected }
}

/** The text before the edit, unchanged, with the selection where it was */
function keep(mask: Mask, edit: MaskEdit, rejected: string): MaskResult {
  const { raw } = mask.clean(edit.value)
  const { value, selectionStart, selectionEnd, data } = edit

  // Typing the character already after the caret, like `)` or `.`, steps over it
  const typesOver = selectionStart === selectionEnd && !!data && value.startsWith(data, selectionStart)

  return {
    value,
    rawValue: raw,
    caret: typesOver ? selectionStart + data.length : selectionStart,
    complete: mask.isComplete(raw),
    rejected,
  }
}

/* -----------------------------------------------------------------------------
 * Edits
 * -----------------------------------------------------------------------------*/

function applyInsert(mask: Mask, edit: MaskEdit): MaskResult {
  const { value, selectionStart: start, selectionEnd: end, inputType } = edit
  const data = (edit.data ?? "").slice(0, MAX_INSERT_LENGTH)
  const rest = value.slice(0, start) + value.slice(end)

  const prepared = mask.prepare?.(data, { inputType, text: rest, replacesAll: !rest }) ?? data

  // The mask turned the key down, like a second decimal mark
  if (data && !prepared) return keep(mask, edit, data)

  const text = value.slice(0, start) + prepared + value.slice(end)
  const result = settle(mask, text, start + prepared.length)

  // None of the inserted text was taken, like a letter in a phone number: the text and its selection stay
  if (result.rejected && result.value === settle(mask, rest, start).value) {
    return keep(mask, edit, result.rejected)
  }

  return result
}

function applyDelete(mask: Mask, edit: MaskEdit): MaskResult {
  const edited = getDeletedText(mask, edit)

  // Nothing removed, like Backspace at the start: the caret stays put
  if (edited.text === edit.value) return keep(mask, edit, "")

  const result = settle(mask, edited.text, edited.caret, { deleting: true })

  // Only literals were removed, and the mask wrote them back
  if (result.value === edit.value) return keep(mask, edit, "")

  return result
}

function getDeletedText(mask: Mask, edit: MaskEdit): EditedText {
  const { value, selectionStart: start, selectionEnd: end, inputType } = edit

  if (start !== end) {
    return { text: value.slice(0, start) + value.slice(end), caret: start }
  }

  const positions = getRawPositions(mask, value)

  switch (inputType) {
    case "deleteContentBackward": {
      const from = positions.findLast((position) => position < start)

      // Literals typed after the last raw character go first, so an Android double-space never takes a digit
      const hasTypedTail = start === value.length && !!mask.clean(value).tail
      if (from !== undefined && hasTypedTail) return deleteRange(value, from + 1, start)

      if (from !== undefined) return deleteRange(value, from, start)

      // Only literals the user typed (`+7`) are left: they go one at a time
      const onlyLiterals = !mask.clean(value).raw
      return deleteRange(value, onlyLiterals ? Math.max(0, start - 1) : start, start)
    }

    case "deleteContentForward": {
      const to = positions.find((position) => position >= start)
      return deleteRange(value, start, to === undefined ? start : to + 1)
    }

    case "deleteWordBackward": {
      const from = getWordStart(positions, start)
      return deleteRange(value, from ?? start, start)
    }

    case "deleteWordForward": {
      const to = getWordEnd(positions, start)
      return deleteRange(value, start, to ?? start)
    }

    case "deleteSoftLineBackward":
    case "deleteHardLineBackward":
      return deleteRange(value, 0, start)

    case "deleteSoftLineForward":
    case "deleteHardLineForward":
      return deleteRange(value, start, value.length)

    case "deleteEntireSoftLine":
      return deleteRange(value, 0, value.length)

    default:
      return { text: value, caret: start }
  }
}

function deleteRange(value: string, from: number, to: number): EditedText {
  return { text: value.slice(0, from) + value.slice(to), caret: from }
}

/* -----------------------------------------------------------------------------
 * Positions
 * -----------------------------------------------------------------------------*/

/** Where each raw character sits, or every index when the text isn't formatted by the mask */
function getRawPositions(mask: Mask, value: string) {
  const { raw, tail = "" } = mask.clean(value)
  const formatted = mask.format(raw)
  if (formatted.value + tail === value) return formatted.positions
  return Array.from(value, (_, index) => index)
}

/** A word is a run of raw characters with no literal between them */
function getWordStart(positions: number[], caret: number) {
  let index = positions.findLastIndex((position) => position < caret)
  if (index === -1) return

  while (index > 0 && positions[index - 1] === positions[index] - 1) index--
  return positions[index]
}

function getWordEnd(positions: number[], caret: number) {
  let index = positions.findIndex((position) => position >= caret)
  if (index === -1) return

  while (index < positions.length - 1 && positions[index + 1] === positions[index] + 1) index++
  return positions[index] + 1
}

function getCaretAfter(positions: number[], count: number, length: number) {
  if (count === 0) return positions[0] ?? length
  return positions[count - 1] + 1
}
