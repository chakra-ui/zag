// @vitest-environment jsdom

import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { trackInteractOutside } from "../src/interact-outside"

// Native listeners on `document`, by event type
let active: Map<string, number>

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "setTimeout", "clearTimeout"] })
  active = new Map()
  const add = document.addEventListener.bind(document)
  const remove = document.removeEventListener.bind(document)
  vi.spyOn(document, "addEventListener").mockImplementation((type, listener, options) => {
    active.set(type, (active.get(type) ?? 0) + 1)
    add(type, listener, options)
  })
  vi.spyOn(document, "removeEventListener").mockImplementation((type, listener, options) => {
    active.set(type, (active.get(type) ?? 0) - 1)
    remove(type, listener, options)
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  document.body.innerHTML = ""
})

function open() {
  const node = document.createElement("div")
  document.body.append(node)
  return trackInteractOutside(node, { defer: true, onInteractOutside: vi.fn() })
}

const count = (type: string) => active.get(type) ?? 0

test("layers opening in the same frame share one native key listener", () => {
  const stops = [open(), open(), open(), open(), open()]

  expect(count("keydown")).toBe(1)
  expect(count("keyup")).toBe(1)
  stops.forEach((stop) => stop())
})

test("the key listeners are removed after the first frame", () => {
  const stops = [open(), open(), open()]
  vi.advanceTimersToNextFrame()

  expect(count("keydown")).toBe(0)
  expect(count("keyup")).toBe(0)
  stops.forEach((stop) => stop())
})

test("closing before the first frame removes the key listeners", () => {
  const stops = [open(), open()]
  stops.forEach((stop) => stop())

  expect(count("keydown")).toBe(0)
  expect(count("keyup")).toBe(0)
})

test("pointer and focus listeners attach right away, one set per layer", () => {
  const stops = [open(), open(), open()]

  expect(count("pointerdown")).toBe(3)
  expect(count("pointerup")).toBe(3)
  expect(count("pointercancel")).toBe(3)
  expect(count("focusin")).toBe(3)
  stops.forEach((stop) => stop())
})

test("closing removes every listener", () => {
  const stops = [open(), open(), open()]
  vi.advanceTimersToNextFrame()
  stops.forEach((stop) => stop())

  expect([...active.values()].every((n) => n === 0)).toBe(true)
  expect(vi.getTimerCount()).toBe(0)
})
