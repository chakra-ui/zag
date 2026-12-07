import { addDomEvent } from "../event"
import { isActiveElement } from "../focus"

type TextField = HTMLInputElement | HTMLTextAreaElement

/**
 * Puts the caret at a position, if the field has focus
 */
export function setCaret(input: TextField | null, position: number) {
  if (!input || !isActiveElement(input)) return
  try {
    const caret = Math.max(0, Math.min(position, input.value.length))
    input.setSelectionRange(caret, caret)
  } catch {}
}

/**
 * Replaces the field's text with a native edit, so the browser can undo it, and puts the caret at `caret`.
 * Only the part that differs is replaced. Returns `false` when the field isn't focused or the browser
 * can't make the edit: set the value yourself then.
 */
export function replaceInputText(input: TextField | null, value: string, caret: number) {
  if (!input || !isActiveElement(input)) return false
  if (input.readOnly || input.disabled) return false
  // Fields like `number` and `email` have no text selection, and throw on `setSelectionRange`
  if (!supportsSelection(input)) return false

  const doc = input.ownerDocument
  if (!doc.queryCommandSupported?.("insertText")) return false

  const from = input.value
  const { start, fromEnd, toEnd } = getChangedRange(from, value)

  // Same text: nothing to insert, and no `input` event fires
  if (start === fromEnd && start === toEnd) {
    setCaret(input, caret)
    return true
  }

  const { selectionStart, selectionEnd, selectionDirection } = input

  input.setSelectionRange(start, fromEnd)
  // Deprecated, but the only edit the browser can undo
  const edited = doc.execCommand("insertText", false, value.slice(start, toEnd))

  if (!edited || input.value !== value) {
    // Nothing changed: put the selection back where it was
    if (input.value === from) input.setSelectionRange(selectionStart, selectionEnd, selectionDirection ?? undefined)
    return false
  }

  setCaret(input, caret)
  return true
}

/**
 * Calls `onChange` with the caret position when it moves in the focused field, by typing, clicks or script.
 * Selections that aren't collapsed are skipped.
 */
export function trackCaret(input: TextField | null, onChange: (caret: number) => void) {
  if (!input) return

  let last: number | null = null

  const onSelectionChange = () => {
    if (!isActiveElement(input)) return
    const { selectionStart, selectionEnd } = input
    if (selectionStart == null || selectionStart !== selectionEnd) return
    // The input's event also bubbles to the document: report each move once
    if (selectionStart === last) return
    last = selectionStart
    onChange(selectionStart)
  }

  // Inputs fire `selectionchange` themselves in some browsers, and only on the document in others
  const cleanups = [
    addDomEvent(input.ownerDocument, "selectionchange", onSelectionChange),
    addDomEvent(input, "selectionchange", onSelectionChange),
  ]

  return () => cleanups.forEach((cleanup) => cleanup())
}

/** The range that differs between two texts, widened to whole characters in both */
function getChangedRange(from: string, to: string) {
  let start = 0
  while (start < from.length && start < to.length && from[start] === to[start]) start++

  let suffix = 0
  while (suffix < from.length - start && suffix < to.length - start && from.at(-1 - suffix) === to.at(-1 - suffix)) {
    suffix++
  }

  // The browser won't edit inside `👍🏽`, `🇳🇬` or `é`
  const fromBounds = getGraphemeBounds(from)
  const toBounds = getGraphemeBounds(to)

  while (start > 0 && !(fromBounds.has(start) && toBounds.has(start))) start--
  while (suffix > 0 && !(fromBounds.has(from.length - suffix) && toBounds.has(to.length - suffix))) suffix--

  return { start, fromEnd: from.length - suffix, toEnd: to.length - suffix }
}

function supportsSelection(input: TextField) {
  try {
    return input.selectionStart != null
  } catch {
    return false
  }
}

let segmenter: Intl.Segmenter | undefined

/** Offsets where a user-perceived character starts, plus the end */
function getGraphemeBounds(text: string) {
  segmenter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" })
  const bounds = new Set<number>([0, text.length])
  for (const { index } of segmenter.segment(text)) bounds.add(index)
  return bounds
}
