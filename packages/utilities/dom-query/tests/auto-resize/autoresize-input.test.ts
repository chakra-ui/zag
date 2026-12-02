// @vitest-environment jsdom

import { afterEach, expect, test, vi } from "vitest"
import { autoResizeInput } from "../../src/auto-resize"

const GHOST = "[data-autoresize-ghost]"

afterEach(() => {
  document.body.innerHTML = ""
  vi.useRealTimers()
})

const ghostRules = () =>
  [...document.styleSheets, ...document.adoptedStyleSheets].flatMap((sheet) =>
    [...sheet.cssRules].map((rule) => (rule as CSSStyleRule).selectorText).filter((s) => s?.includes("autoresize")),
  )

test("renders a bare ghost per input, styled from a shared sheet", () => {
  const a = document.createElement("input")
  const b = document.createElement("input")
  document.body.append(a, b)

  const cleanupA = autoResizeInput(a)!
  const cleanupB = autoResizeInput(b)!

  const ghosts = document.querySelectorAll(GHOST)
  expect(ghosts).toHaveLength(2)
  ghosts.forEach((ghost) => {
    expect(ghost.hasAttribute("style")).toBe(false)
    expect(ghost.hasAttribute("id")).toBe(false)
  })
  // base rule plus one per ghost, and no <style> in the DOM
  expect(document.querySelector("style")).toBeNull()
  expect(ghostRules()).toHaveLength(3)

  cleanupA()
  expect(document.querySelectorAll(GHOST)).toHaveLength(1)
  expect(ghostRules()).toHaveLength(2)
  cleanupB()
  expect(ghostRules()).toHaveLength(1)
})

test("a frame pending at cleanup doesn't touch the input", () => {
  vi.useFakeTimers()
  const input = document.createElement("input")
  document.body.append(input)

  const cleanup = autoResizeInput(input)!
  input.dispatchEvent(new Event("input"))
  cleanup()
  vi.runAllTimers()

  expect(input.style.width).toBe("")
})
