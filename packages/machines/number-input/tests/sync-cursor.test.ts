// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { beforeEach, expect, test, vi } from "vitest"
import { connect } from "../src/number-input.connect"
import { machine } from "../src/number-input.machine"

beforeEach(() => {
  // Frames run only when advanced, as when they come late
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  return () => vi.useRealTimers()
})

function setup(options: { shadow?: boolean } = {}) {
  const host = document.createElement("div")
  const container = options.shadow ? host.attachShadow({ mode: "open" }) : host
  return mountMachine({
    machine,
    connect,
    props: { id: "n", getRootNode: options.shadow ? () => container as ShadowRoot : undefined },
    render(bind) {
      const input = container.appendChild(document.createElement("input"))
      bind(input, (api) => api.getInputProps())
      return { root: host, input }
    },
  })
}

async function type(input: HTMLInputElement, text: string, act: (fn: () => void) => Promise<void>) {
  await act(() => input.focus())
  input.value = text
  input.setSelectionRange(text.length, text.length)
  await act(() => input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText" })))
}

test("keeps the caret where the user typed", async () => {
  const { input, act } = setup()
  await type(input, "12345", act)

  vi.advanceTimersToNextFrame()
  expect(input.selectionStart).toBe(5)
})

test("keeps the caret the user moved before the frame", async () => {
  const { input, act } = setup()
  await type(input, "12345", act)
  input.setSelectionRange(2, 2)

  vi.advanceTimersToNextFrame()
  expect(input.selectionStart).toBe(2)
})

test("in a shadow root, keeps the caret the user moved before the frame", async () => {
  const { input, act } = setup({ shadow: true })
  await type(input, "12345", act)
  input.setSelectionRange(2, 2)

  vi.advanceTimersToNextFrame()
  expect(input.selectionStart).toBe(2)
})
