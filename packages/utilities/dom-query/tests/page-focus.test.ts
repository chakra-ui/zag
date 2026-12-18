// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { trackPageFocus } from "../src/page-focus"

// jsdom doesn't move focus between windows, so `hasFocus()` is set by each test
function setPageFocus(focused: boolean) {
  vi.spyOn(document, "hasFocus").mockReturnValue(focused)
}

function addFrame() {
  const iframe = document.createElement("iframe")
  document.body.append(iframe)
  return iframe.contentWindow!
}

function fire(win: Window, type: "blur" | "focus") {
  win.dispatchEvent(new Event(type))
  vi.runAllTimers()
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  document.body.innerHTML = ""
})

describe("trackPageFocus", () => {
  test("reports leaving and coming back to the page", () => {
    const fn = vi.fn()
    const stop = trackPageFocus(window, fn)

    setPageFocus(false)
    fire(window, "blur")
    expect(fn).toHaveBeenLastCalledWith(false)

    setPageFocus(true)
    fire(window, "focus")
    expect(fn).toHaveBeenLastCalledWith(true)

    stop()
  })

  test("doesn't report focus moving into a frame on the page", () => {
    addFrame()
    const fn = vi.fn()
    const stop = trackPageFocus(window, fn)

    setPageFocus(true)
    fire(window, "blur")
    expect(fn).not.toHaveBeenCalledWith(false)

    stop()
  })

  test("reports leaving the page from inside a frame", () => {
    const frame = addFrame()
    const fn = vi.fn()
    const stop = trackPageFocus(window, fn)

    setPageFocus(false)
    fire(frame, "blur")
    expect(fn).toHaveBeenLastCalledWith(false)

    stop()
  })

  test("in a frame, doesn't report focus moving to the parent page", () => {
    const frame = addFrame()
    const fn = vi.fn()
    const stop = trackPageFocus(frame, fn)

    setPageFocus(true)
    fire(frame, "blur")
    expect(fn).not.toHaveBeenCalledWith(false)

    setPageFocus(false)
    fire(window, "blur")
    expect(fn).toHaveBeenLastCalledWith(false)

    stop()
  })

  test("doesn't report after it stops", () => {
    const fn = vi.fn()
    const stop = trackPageFocus(window, fn)

    setPageFocus(false)
    window.dispatchEvent(new Event("blur"))
    stop()
    vi.runAllTimers()
    expect(fn).not.toHaveBeenCalled()
  })
})
