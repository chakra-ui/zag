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

const ghostText = () => document.querySelector(GHOST)!.textContent

test("measures the default value again after a form reset", () => {
  vi.useFakeTimers()
  document.body.innerHTML = `<form><input value="Roadmap" /></form>`
  const input = document.querySelector("input")!
  const cleanup = autoResizeInput(input)!

  input.value = "A longer name"
  input.dispatchEvent(new Event("input"))
  vi.runAllTimers()
  expect(ghostText()).toBe("A longer name")

  input.form!.reset()
  vi.runAllTimers()
  expect(ghostText()).toBe("Roadmap")
  cleanup()
})

test("measures again when web fonts finish loading", () => {
  vi.useFakeTimers()
  const fonts = new EventTarget()
  Object.defineProperty(document, "fonts", { configurable: true, value: fonts })
  const input = document.createElement("input")
  document.body.append(input)
  const cleanup = autoResizeInput(input)!
  vi.runAllTimers()

  input.style.width = ""
  fonts.dispatchEvent(new Event("loadingdone"))
  vi.runAllTimers()
  expect(input.style.width).not.toBe("")

  cleanup()
  Reflect.deleteProperty(document, "fonts")
})

test("never copies a password into the page", () => {
  vi.useFakeTimers()
  const input = document.createElement("input")
  input.type = "password"
  input.value = "secret"
  document.body.append(input)

  const cleanup = autoResizeInput(input)!
  vi.runAllTimers()
  expect(ghostText()).toBe("••••••")
  cleanup()
})

test("cleanup removes the value wrapper", () => {
  const input = document.createElement("input")
  document.body.append(input)

  const cleanup = autoResizeInput(input)!
  expect(Object.getOwnPropertyDescriptor(input, "value")).toBeDefined()

  cleanup()
  expect(Object.getOwnPropertyDescriptor(input, "value")).toBeUndefined()
})
