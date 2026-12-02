// @vitest-environment jsdom

import { noop } from "@zag-js/utils/functions"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { trackPersistentLayer, trackDismissableElement } from "../../src/dismissable"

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

test("pressing or focusing a persistent layer doesn't dismiss", () => {
  const toasts = document.createElement("section")
  const toast = document.createElement("button")
  toasts.append(toast)
  const popover = document.createElement("div")
  const page = document.createElement("button")
  document.body.append(toasts, page, popover)

  const stopPersistent = trackPersistentLayer(toasts)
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
  stopPersistent()
})

const flushMicrotasks = async () => {
  for (let i = 0; i < 3; i++) await Promise.resolve()
}

function openBlockingLayer() {
  const modal = document.createElement("div")
  document.body.append(modal)
  const stop = trackDismissableElement(modal, { pointerBlocking: true, onDismiss: noop, onLayerChange: noop })
  return stop
}

test("a persistent layer keeps pointer events while the page is blocked", async () => {
  const toasts = document.createElement("section")
  document.body.append(toasts)
  const stopPersistent = trackPersistentLayer(toasts)

  const stopModal = openBlockingLayer()
  vi.advanceTimersByTime(0)
  await flushMicrotasks()
  expect(document.body.style.pointerEvents).toBe("none")
  expect(toasts.style.pointerEvents).toBe("auto")

  stopModal()
  await flushMicrotasks()
  expect(toasts.style.pointerEvents).toBe("")
  stopPersistent()
})

test("a persistent layer registered while the page is blocked gets pointer events, and loses them on unregister", async () => {
  const stopModal = openBlockingLayer()
  vi.advanceTimersByTime(0)
  await flushMicrotasks()

  const toasts = document.createElement("section")
  document.body.append(toasts)
  const stopPersistent = trackPersistentLayer(toasts)
  await flushMicrotasks()
  expect(toasts.style.pointerEvents).toBe("auto")

  stopPersistent()
  await flushMicrotasks()
  expect(toasts.style.pointerEvents).toBe("")
  stopModal()
})

test("a persistent layer that sets its own pointer events keeps them", async () => {
  const toasts = document.createElement("section")
  toasts.style.pointerEvents = "none"
  document.body.append(toasts)
  const stopPersistent = trackPersistentLayer(toasts)

  const stopModal = openBlockingLayer()
  vi.advanceTimersByTime(0)
  await flushMicrotasks()
  expect(toasts.style.pointerEvents).toBe("none")

  stopModal()
  await flushMicrotasks()
  expect(toasts.style.pointerEvents).toBe("none")
  stopPersistent()
})

test("unblocking leaves a value the layer set in the meantime", async () => {
  const toasts = document.createElement("section")
  document.body.append(toasts)
  const stopPersistent = trackPersistentLayer(toasts)
  const stopModal = openBlockingLayer()
  vi.advanceTimersByTime(0)
  await flushMicrotasks()

  toasts.style.pointerEvents = "none"
  stopModal()
  await flushMicrotasks()
  expect(toasts.style.pointerEvents).toBe("none")
  stopPersistent()
})
