// @vitest-environment jsdom

import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { trackInteractOutside } from "../src/interact-outside"

function pointer(target: EventTarget, type: string) {
  const event = new MouseEvent(type, { bubbles: true, composed: true, clientX: 1, clientY: 1 })
  Object.defineProperty(event, "pointerType", { value: "mouse" })
  target.dispatchEvent(event)
}

function focusIn(target: EventTarget) {
  target.dispatchEvent(new FocusEvent("focusin", { bubbles: true, composed: true }))
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  document.body.innerHTML = ""
  vi.useRealTimers()
})

test("a deferred focus check inside a shadow root still sees the focused element", () => {
  const host = document.createElement("div")
  document.body.append(host)
  const root = host.attachShadow({ mode: "open" })
  const node = document.createElement("div")
  const sibling = document.createElement("button")
  root.append(node, sibling)

  const onFocusOutside = vi.fn()
  const stop = trackInteractOutside(node, { defer: true, onInteractOutside: onFocusOutside })
  vi.advanceTimersToNextFrame()

  focusIn(sibling)
  vi.advanceTimersToNextFrame()

  expect(onFocusOutside).toHaveBeenCalledTimes(1)
  stop()
})

test("a cancelled press doesn't keep suppressing focus dismissal", () => {
  const node = document.createElement("div")
  const outside = document.createElement("button")
  document.body.append(node, outside)

  const onFocusOutside = vi.fn()
  const stop = trackInteractOutside(node, {
    onInteractOutside: (details) => details.type === "focus" && onFocusOutside(details),
  })
  vi.advanceTimersByTime(0)

  pointer(node, "pointerdown")
  pointer(document, "pointercancel")
  focusIn(outside)

  expect(onFocusOutside).toHaveBeenCalledTimes(1)
  stop()
})

function setupPopup() {
  const page = document.createElement("main")
  const node = document.createElement("div")
  document.body.append(page, node)
  const onPointerDownOutside = vi.fn()
  const onFocusOutside = vi.fn()
  const stop = trackInteractOutside(node, {
    onInteractOutside: (details) =>
      details.type === "focus" ? onFocusOutside(details) : onPointerDownOutside(details),
  })
  vi.advanceTimersByTime(0)
  return { page, onPointerDownOutside, onFocusOutside, stop }
}

test("a press on the page is outside", () => {
  const { page, onPointerDownOutside, stop } = setupPopup()
  pointer(page, "pointerdown")
  expect(onPointerDownOutside).toHaveBeenCalledTimes(1)
  stop()
})

test("a press on a top-level element added after opening is outside", () => {
  const { onPointerDownOutside, stop } = setupPopup()
  const portal = document.createElement("div")
  const button = document.createElement("button")
  portal.append(button)
  document.body.append(portal)

  pointer(button, "pointerdown")
  expect(onPointerDownOutside).toHaveBeenCalledTimes(1)
  stop()
})
