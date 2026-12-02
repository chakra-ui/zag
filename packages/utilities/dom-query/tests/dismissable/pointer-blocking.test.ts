// @vitest-environment jsdom

import { noop } from "@zag-js/utils/functions"
import { afterEach, expect, test } from "vitest"
import { trackDismissableElement } from "../../src/dismissable"

afterEach(() => {
  document.body.innerHTML = ""
})

const flush = () => new Promise((resolve) => setTimeout(resolve))

test("a persistent element mounted while the page is blocked gets pointer events, and loses them on close", async () => {
  const modal = document.createElement("div")
  document.body.append(modal)
  let panel: HTMLElement | null = null

  const stop = trackDismissableElement(modal, {
    pointerBlocking: true,
    persistentElements: [() => panel],
    onLayerChange: noop,
    onDismiss: noop,
  })
  await flush()

  panel = document.createElement("section")
  document.body.append(panel)
  await flush()
  expect(panel.style.pointerEvents).toBe("auto")

  stop()
  expect(panel.style.pointerEvents).toBe("")
})
