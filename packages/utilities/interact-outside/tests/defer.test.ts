// @vitest-environment jsdom

import { afterEach, expect, test, vi } from "vitest"
import { trackInteractOutside } from "../src"

function frame() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}

afterEach(() => {
  document.body.innerHTML = ""
})

test("with a getter, tracks the node the framework commits, not the one it replaced", async () => {
  const rendered = document.createElement("div")
  document.body.append(rendered)
  let current = rendered
  const onPointerDownOutside = vi.fn()
  const cleanup = trackInteractOutside(() => current, { defer: true, onPointerDownOutside })

  const committed = document.createElement("div")
  const button = document.createElement("button")
  committed.append(button)
  rendered.replaceWith(committed)
  current = committed
  await frame()

  button.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, composed: true }))
  await frame()
  await frame()

  expect(onPointerDownOutside).not.toHaveBeenCalled()
  cleanup()
})
