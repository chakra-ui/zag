// @vitest-environment jsdom

import { noop } from "@zag-js/utils/functions"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { trackDismissableBranch, trackDismissableElement } from "../../src/dismissable"

function pointer(target: EventTarget, type: string) {
  const event = new MouseEvent(type, { bubbles: true, composed: true, clientX: 1, clientY: 1 })
  Object.defineProperty(event, "pointerType", { value: "mouse" })
  target.dispatchEvent(event)
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  document.body.innerHTML = ""
  vi.useRealTimers()
})

test("pressing or focusing a branch mounted before opening doesn't dismiss", () => {
  const toasts = document.createElement("section")
  const toast = document.createElement("button")
  toasts.append(toast)
  const popover = document.createElement("div")
  const page = document.createElement("button")
  document.body.append(toasts, page, popover)

  const stopBranch = trackDismissableBranch(toasts)
  const onDismiss = vi.fn()
  const stop = trackDismissableElement(popover, { onDismiss, onLayerChange: noop })
  vi.advanceTimersByTime(0)

  pointer(toast, "pointerdown")
  pointer(toast, "pointerup")
  toast.focus()
  expect(onDismiss).not.toHaveBeenCalled()

  pointer(page, "pointerdown")
  expect(onDismiss).toHaveBeenCalledTimes(1)

  stop()
  stopBranch()
})
