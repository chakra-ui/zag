// @vitest-environment jsdom

import { afterEach, describe, expect, test, vi } from "vitest"
import { replaceInputText, trackCaret } from "../src/caret"

function renderInput(type = "text", value = "") {
  const input = document.createElement("input")
  input.type = type
  input.value = value
  document.body.append(input)
  input.focus()
  return input
}

afterEach(() => {
  document.body.innerHTML = ""
})

describe("caret / replaceInputText", () => {
  test("returns false for a number input, which has no text selection", () => {
    const input = renderInput("number", "12")
    expect(() => replaceInputText(input, "123", 3)).not.toThrow()
    expect(replaceInputText(input, "123", 3)).toBe(false)
  })

  test("returns false for an email input, which has no text selection", () => {
    const input = renderInput("email", "a@b.co")
    expect(replaceInputText(input, "a@b.com", 7)).toBe(false)
  })

  test("returns false when the field isn't focused", () => {
    const input = renderInput("text", "is:")
    input.blur()
    expect(replaceInputText(input, "is:open", 7)).toBe(false)
  })
})

// jsdom has no `insertText`: replace the selection the way the browser does
function mockInsertText({ succeed = true } = {}) {
  const ranges: Array<[number, number, string]> = []
  ;(document as any).queryCommandSupported = () => true
  ;(document as any).execCommand = (_command: string, _ui: boolean, text: string) => {
    const input = document.activeElement as HTMLInputElement
    const start = input.selectionStart!
    const end = input.selectionEnd!
    ranges.push([start, end, text])
    if (!succeed) return false
    input.value = input.value.slice(0, start) + text + input.value.slice(end)
    input.setSelectionRange(start + text.length, start + text.length)
    return true
  }
  return ranges
}

describe("caret / replaceInputText with an edit", () => {
  afterEach(() => {
    delete (document as any).execCommand
    delete (document as any).queryCommandSupported
  })

  test("replaces a whole emoji, never half of one", () => {
    const ranges = mockInsertText()
    const input = renderInput("text", "a😀b")

    expect(replaceInputText(input, "a😁b", 3)).toBe(true)
    expect(ranges).toEqual([[1, 3, "😁"]])
    expect(input.value).toBe("a😁b")
  })

  test("includes both halves of an emoji that shares its final code unit with the replacement", () => {
    const ranges = mockInsertText()
    const input = renderInput("text", "\u{1F600}x")

    expect(replaceInputText(input, "\u{1FA00}x", 2)).toBe(true)
    expect(ranges).toEqual([[0, 2, "\u{1FA00}"]])
  })

  test.each([
    { name: "an emoji with a skin-tone modifier", from: "a👍🏻b", to: "a👍🏽b", range: [1, 5, "👍🏽"] },
    { name: "a flag", from: "a🇺🇸b", to: "a🇺🇦b", range: [1, 5, "🇺🇦"] },
    { name: "a ZWJ emoji", from: "a👩‍💻b", to: "a👩‍🔧b", range: [1, 6, "👩‍🔧"] },
    { name: "a combining accent", from: "cafe\u0301!", to: "cafe\u0300!", range: [3, 5, "e\u0300"] },
    { name: "an added combining accent", from: "cafe!", to: "cafe\u0301!", range: [3, 4, "e\u0301"] },
    { name: "a removed combining accent", from: "cafe\u0301!", to: "cafe!", range: [3, 5, "e"] },
  ])("uses whole graphemes when editing $name", ({ from, to, range }) => {
    const ranges = mockInsertText()
    const input = renderInput("text", from)

    expect(replaceInputText(input, to, to.length)).toBe(true)
    expect(ranges).toEqual([range])
    expect(input.value).toBe(to)
  })

  test("leaves a read-only field and its selection alone", () => {
    const ranges = mockInsertText()
    const input = renderInput("text", "abc")
    input.readOnly = true
    input.setSelectionRange(0, 0)

    expect(replaceInputText(input, "aBc", 3)).toBe(false)
    expect(ranges).toEqual([])
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 0])
  })

  test("puts the selection back when the edit fails", () => {
    mockInsertText({ succeed: false })
    const input = renderInput("text", "abc")
    input.setSelectionRange(0, 0)

    expect(replaceInputText(input, "aBc", 3)).toBe(false)
    expect(input.value).toBe("abc")
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 0])
  })
})

describe("caret / trackCaret", () => {
  test("reports one move once, though the event reaches the input and the document", () => {
    const input = renderInput("text", "abc")
    const onChange = vi.fn()
    const cleanup = trackCaret(input, onChange)

    input.setSelectionRange(1, 1)
    input.dispatchEvent(new Event("selectionchange", { bubbles: true }))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(1)
    cleanup?.()
  })

  test("reports a move that only reaches the document", () => {
    const input = renderInput("text", "abc")
    const onChange = vi.fn()
    const cleanup = trackCaret(input, onChange)

    input.setSelectionRange(2, 2)
    document.dispatchEvent(new Event("selectionchange"))

    expect(onChange).toHaveBeenCalledWith(2)
    cleanup?.()
  })
})
