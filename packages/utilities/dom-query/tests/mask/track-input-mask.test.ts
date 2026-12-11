// @vitest-environment jsdom

import { afterEach, describe, expect, test, vi } from "vitest"
import { createNumberMask, createPatternMask, trackInputMask } from "../../src/mask"

const phone = createPatternMask("(999) 999-9999")

function renderInput(value = "", type = "text") {
  const input = document.createElement("input")
  input.type = type
  input.value = value
  document.body.append(input)
  input.focus()
  if (type !== "number") input.setSelectionRange(value.length, value.length)
  return input
}

// jsdom has no `insertText`: replace the selection and fire `input`, as the browser does
function mockInsertText() {
  ;(document as any).queryCommandSupported = () => true
  ;(document as any).execCommand = (_command: string, _ui: boolean, text: string) => {
    const input = document.activeElement as HTMLInputElement
    const start = input.selectionStart!
    const end = input.selectionEnd!
    input.value = input.value.slice(0, start) + text + input.value.slice(end)
    input.setSelectionRange(start + text.length, start + text.length)
    input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }))
    return true
  }
}

function fireBeforeInput(input: HTMLInputElement, inputType: string, data: string | null = null) {
  const event = new InputEvent("beforeinput", { bubbles: true, cancelable: true, inputType, data })
  input.dispatchEvent(event)
  return event
}

function typeChars(input: HTMLInputElement, chars: string) {
  for (const char of chars) fireBeforeInput(input, "insertText", char)
}

afterEach(() => {
  document.body.innerHTML = ""
  delete (document as any).execCommand
  delete (document as any).queryCommandSupported
})

describe("trackInputMask / typing", () => {
  test("formats each typed character and cancels the native edit", () => {
    mockInsertText()
    const input = renderInput()
    trackInputMask(input, { mask: phone })

    const event = fireBeforeInput(input, "insertText", "5")

    expect(event.defaultPrevented).toBe(true)
    expect(input.value).toBe("(5")
    expect(input.selectionStart).toBe(2)
  })

  test("reports the raw value once per change", () => {
    mockInsertText()
    const input = renderInput()
    const onValueChange = vi.fn()
    trackInputMask(input, { mask: phone, onValueChange })

    typeChars(input, "5551")

    expect(input.value).toBe("(555) 1")
    expect(onValueChange).toHaveBeenCalledTimes(4)
    expect(onValueChange).toHaveBeenLastCalledWith({ value: "(555) 1", rawValue: "5551", complete: false })
  })

  test("reports complete when the last slot fills", () => {
    mockInsertText()
    const input = renderInput()
    const onValueChange = vi.fn()
    trackInputMask(input, { mask: phone, onValueChange })

    typeChars(input, "5551234567")

    expect(onValueChange).toHaveBeenLastCalledWith({ value: "(555) 123-4567", rawValue: "5551234567", complete: true })
  })

  test("reports refused characters and leaves the value alone", () => {
    mockInsertText()
    const input = renderInput("(555")
    const onReject = vi.fn()
    const onValueChange = vi.fn()
    trackInputMask(input, { mask: phone, onReject, onValueChange })

    fireBeforeInput(input, "insertText", "x")

    expect(input.value).toBe("(555")
    expect(onReject).toHaveBeenCalledWith({ text: "x" })
    expect(onValueChange).not.toHaveBeenCalled()
  })
})

describe("trackInputMask / deleting", () => {
  test("backspace after a literal removes the digit before it", () => {
    mockInsertText()
    const input = renderInput("(555) 1")
    input.setSelectionRange(6, 6)
    trackInputMask(input, { mask: phone })

    fireBeforeInput(input, "deleteContentBackward")

    expect(input.value).toBe("(551")
    expect(input.selectionStart).toBe(3)
  })
})

describe("trackInputMask / refusals", () => {
  test("keeps the selection when nothing typed over it is taken", () => {
    mockInsertText()
    const input = renderInput("(555) 123")
    input.setSelectionRange(1, 4)
    trackInputMask(input, { mask: phone })

    fireBeforeInput(input, "insertText", "x")

    expect(input.value).toBe("(555) 123")
    expect([input.selectionStart, input.selectionEnd]).toEqual([1, 4])
  })

  test("refuses an edit past maxlength", () => {
    mockInsertText()
    const input = renderInput("(555")
    input.maxLength = 4
    const onReject = vi.fn()
    trackInputMask(input, { mask: phone, onReject })

    const event = fireBeforeInput(input, "insertText", "1")

    expect(event.defaultPrevented).toBe(true)
    expect(input.value).toBe("(555")
    expect(onReject).toHaveBeenCalledWith({ text: "1" })
  })
})

describe("trackInputMask / keyboards that ignore preventDefault", () => {
  test("puts back the written value when the keyboard deletes again", () => {
    mockInsertText()
    const input = renderInput("(555) 12")
    trackInputMask(input, { mask: phone })

    fireBeforeInput(input, "deleteContentBackward")
    expect(input.value).toBe("(555) 1")

    // The keyboard's own Backspace lands after the masked one
    input.value = "(555) "
    input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "deleteContentBackward" }))

    expect(input.value).toBe("(555) 1")
  })
})

describe("trackInputMask / blur and change", () => {
  test("drops leading zeros when the input loses focus", () => {
    const input = renderInput()
    const onValueChange = vi.fn()
    trackInputMask(input, { mask: createNumberMask(), onValueChange })

    input.value = "007"
    input.dispatchEvent(new Event("input", { bubbles: true }))
    input.dispatchEvent(new FocusEvent("blur"))

    expect(input.value).toBe("7")
    expect(onValueChange).toHaveBeenLastCalledWith({ value: "7", rawValue: "7", complete: true })
  })

  test("formats a value autofill set with only a change event", () => {
    const input = renderInput()
    trackInputMask(input, { mask: phone })

    input.value = "5551234567"
    input.dispatchEvent(new Event("change", { bubbles: true }))

    expect(input.value).toBe("(555) 123-4567")
  })
})

describe("trackInputMask / edits the browser makes", () => {
  test("leaves undo to the browser", () => {
    mockInsertText()
    const input = renderInput("(555")
    trackInputMask(input, { mask: phone })

    const event = fireBeforeInput(input, "historyUndo")

    expect(event.defaultPrevented).toBe(false)
  })

  test("formats autofilled text on input", () => {
    const input = renderInput()
    const onValueChange = vi.fn()
    trackInputMask(input, { mask: phone, onValueChange })

    input.value = "5551234567"
    input.dispatchEvent(new Event("input", { bubbles: true }))

    expect(input.value).toBe("(555) 123-4567")
    expect(onValueChange).toHaveBeenCalledWith({ value: "(555) 123-4567", rawValue: "5551234567", complete: true })
  })

  test("lets composition through and formats once it ends", () => {
    mockInsertText()
    const input = renderInput()
    trackInputMask(input, { mask: phone })

    input.dispatchEvent(new CompositionEvent("compositionstart"))
    const event = fireBeforeInput(input, "insertText", "5")
    input.value = "５５５"
    input.dispatchEvent(new Event("input", { bubbles: true }))

    expect(event.defaultPrevented).toBe(false)
    expect(input.value).toBe("５５５")

    input.dispatchEvent(new CompositionEvent("compositionend"))

    expect(input.value).toBe("(555")
  })
})

describe("trackInputMask / setup", () => {
  test("formats the initial value without reporting a change", () => {
    const input = renderInput("5551234567")
    const onValueChange = vi.fn()
    const onInput = vi.fn()
    input.addEventListener("input", onInput)

    trackInputMask(input, { mask: phone, onValueChange })

    expect(input.value).toBe("(555) 123-4567")
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onInput).not.toHaveBeenCalled()
  })

  test("sets the value with an input event when the browser can't make a native edit", () => {
    const input = renderInput()
    const onInput = vi.fn()
    input.addEventListener("input", onInput)
    trackInputMask(input, { mask: phone })

    fireBeforeInput(input, "insertText", "5")

    expect(input.value).toBe("(5")
    expect(onInput).toHaveBeenCalledTimes(1)
  })

  test("stops after cleanup", () => {
    mockInsertText()
    const input = renderInput()
    const cleanup = trackInputMask(input, { mask: phone })

    cleanup?.()
    const event = fireBeforeInput(input, "insertText", "5")

    expect(event.defaultPrevented).toBe(false)
  })

  test("warns about an input with no text selection", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const input = renderInput("", "number")

    trackInputMask(input, { mask: createNumberMask() })

    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()
  })
})
