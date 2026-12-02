// @vitest-environment jsdom

import { noop } from "@zag-js/utils/functions"
import { afterEach, expect, test, vi } from "vitest"
import { trackDismissableElement } from "../../src/dismissable"

afterEach(() => {
  document.body.innerHTML = ""
})

const pressEscape = () => {
  const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })
  document.dispatchEvent(event)
  return event
}

test("one Escape closes only the child, even when the child registered first and leaves at once", () => {
  const parentEl = document.createElement("div")
  const childEl = document.createElement("div")
  document.body.append(parentEl, childEl)

  const onParentDismiss = vi.fn()
  // registered first, so its Escape listener runs first
  const stopChild = trackDismissableElement(childEl, {
    id: "child",
    parentId: "parent",
    onLayerChange: noop,
    onDismiss: () => stopChild(),
  })
  const stopParent = trackDismissableElement(parentEl, {
    id: "parent",
    onLayerChange: noop,
    onDismiss: onParentDismiss,
  })

  const event = pressEscape()
  expect(event.defaultPrevented).toBe(true)
  expect(onParentDismiss).not.toHaveBeenCalled()

  pressEscape()
  expect(onParentDismiss).toHaveBeenCalledTimes(1)
  stopParent()
})

test("an Escape another handler already took doesn't dismiss", () => {
  const el = document.createElement("div")
  document.body.append(el)
  const onDismiss = vi.fn()
  const stop = trackDismissableElement(el, { onLayerChange: noop, onDismiss })
  const claim = (event: KeyboardEvent) => event.preventDefault()
  window.addEventListener("keydown", claim, { capture: true })

  pressEscape()
  expect(onDismiss).not.toHaveBeenCalled()
  window.removeEventListener("keydown", claim, { capture: true })
  stop()
})
