import { replaceInputText, setCaret } from "../caret"
import { addGlobalEvent } from "../event"
import { dispatchInputValueEvent, setElementValue } from "../form"
import { applyMaskEdit, conformMask, finishMask } from "./edit"
import type { Mask, MaskResult } from "./types"

export interface InputMaskValueDetails {
  /** The formatted text */
  value: string
  /** The value without formatting, as the mask's `clean` returns it */
  rawValue: string
  /** Whether the raw value fills the mask */
  complete: boolean
}

export interface InputMaskRejectDetails {
  /** The characters the mask refused */
  text: string
}

export interface TrackInputMaskOptions {
  /** The mask, from `createPatternMask` or `createNumberMask` */
  mask: Mask
  /** Called when the raw value changes */
  onValueChange?: ((details: InputMaskValueDetails) => void) | undefined
  /** Called when typed or pasted characters are refused */
  onReject?: ((details: InputMaskRejectDetails) => void) | undefined
}

type Phase = "idle" | "composing" | "writing"

type MaskInput =
  | { type: "EDIT"; event: InputEvent }
  | { type: "INPUT"; event: Event }
  | { type: "COMPOSITION_START" }
  | { type: "COMPOSITION_END" }
  | { type: "CHANGE" }
  | { type: "BLUR" }

interface WrittenEdit {
  inputType: string
  value: string
  caret: number
}

// Fields with no text selection can't be masked
const SELECTABLE_TYPES = new Set(["text", "tel", "search", "url", "password"])

/**
 * Formats what's typed, pasted or autofilled into an input with a mask, and keeps the caret after the same
 * characters. Edits stay on the browser's undo stack. Returns a cleanup.
 */
export function trackInputMask(input: HTMLInputElement | null, options: TrackInputMaskOptions) {
  if (!input) return

  const { mask } = options

  if (process.env.NODE_ENV !== "production" && !SELECTABLE_TYPES.has(input.type)) {
    console.warn(`[zag-js] trackInputMask needs an input with a text selection, not type="${input.type}"`)
  }

  /* -----------------------------------------------------------------------------
   * State
   * -----------------------------------------------------------------------------*/

  const initial = conformMask(mask, input.value)

  const state = {
    phase: "idle" as Phase,
    rawValue: initial.rawValue,
    // The last edit written, so a keyboard that ignored its `preventDefault` can be undone
    written: undefined as WrittenEdit | undefined,
  }

  // A value given before the mask attached is formatted without an event, so no change is reported on mount
  if (initial.value !== input.value) setElementValue(input, initial.value)

  /* -----------------------------------------------------------------------------
   * Transitions: every input goes through here
   * -----------------------------------------------------------------------------*/

  function send(event: MaskInput) {
    switch (event.type) {
      case "EDIT":
        state.written = undefined
        if (state.phase !== "idle" || event.event.isComposing) return
        return edit(event.event)

      case "INPUT":
        if (state.phase !== "idle" || (event.event as InputEvent).isComposing) return
        if (isIgnoredPrevent(event.event as InputEvent)) return restore()
        state.written = undefined
        return conform()

      case "COMPOSITION_START":
        state.phase = "composing"
        return

      case "COMPOSITION_END":
        state.phase = "idle"
        return conform()

      case "CHANGE":
        if (state.phase !== "idle") return
        return conform()

      case "BLUR":
        state.phase = "idle"
        return finish()
    }
  }

  /* -----------------------------------------------------------------------------
   * Steps
   * -----------------------------------------------------------------------------*/

  function edit(event: InputEvent) {
    const { selectionStart, selectionEnd, value } = input!

    // No selection to read, as in `type="number"`: the browser edits and the result is conformed on `input`
    if (selectionStart == null || selectionEnd == null) return

    const data = event.data ?? event.dataTransfer?.getData("text/plain")
    const result = applyMaskEdit(mask, { value, selectionStart, selectionEnd, inputType: event.inputType, data })

    // Undo, redo, drops and autocorrect are the browser's; their result is conformed on `input`
    if (!result) return

    event.preventDefault()

    // Writing from script ignores `maxlength`, so it's checked here
    if (input!.maxLength >= 0 && result.value.length > input!.maxLength) {
      if (data) options.onReject?.({ text: data })
      return
    }

    // A refused insert keeps the selection as it was
    const isRefused = result.value === value && result.rejected
    if (!isRefused) write(result)

    state.written = { inputType: event.inputType, value: result.value, caret: result.caret }
    report(result)
  }

  function conform() {
    const caret = input!.selectionStart ?? input!.value.length
    const result = conformMask(mask, input!.value, caret)

    write(result)
    report(result)
  }

  function finish() {
    const result = finishMask(mask, input!.value)
    if (result.value !== input!.value) write(result)
    report(result)
  }

  /** Puts back what was written, after a keyboard made its own edit anyway */
  function restore() {
    const written = state.written!
    state.written = undefined
    write({ ...conformMask(mask, written.value), caret: written.caret })
  }

  function write(result: MaskResult) {
    if (result.value === input!.value) {
      setCaret(input, result.caret)
      return
    }

    state.phase = "writing"

    // A native edit keeps undo working; unfocused, set the value with an event React's tracker hears
    if (!replaceInputText(input, result.value, result.caret)) {
      dispatchInputValueEvent(input, { value: result.value })
      setCaret(input, result.caret)
    }

    state.phase = "idle"
  }

  function report(result: MaskResult) {
    if (result.rejected) {
      options.onReject?.({ text: result.rejected })
    }

    if (result.rawValue === state.rawValue) return
    state.rawValue = result.rawValue
    options.onValueChange?.({ value: result.value, rawValue: result.rawValue, complete: result.complete })
  }

  // SwiftKey on Android ignores `preventDefault` on Backspace and deletes again after the edit was written
  function isIgnoredPrevent(event: InputEvent) {
    const { written } = state
    return !!written && event.inputType === written.inputType && input!.value !== written.value
  }

  /* -----------------------------------------------------------------------------
   * Listeners: they only turn DOM events into inputs
   * -----------------------------------------------------------------------------*/

  const cleanups = [
    addGlobalEvent<InputEvent>(input, "beforeinput", (event) => send({ type: "EDIT", event })),
    addGlobalEvent(input, "input", (event) => send({ type: "INPUT", event })),
    addGlobalEvent(input, "compositionstart", () => send({ type: "COMPOSITION_START" })),
    addGlobalEvent(input, "compositionend", () => send({ type: "COMPOSITION_END" })),
    // Safari's autofill can set the value with no `input` event
    addGlobalEvent(input, "change", () => send({ type: "CHANGE" })),
    addGlobalEvent(input, "blur", () => send({ type: "BLUR" })),
  ]

  return () => {
    for (const cleanup of cleanups) cleanup()
  }
}
