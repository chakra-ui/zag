// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { beforeEach, expect, test, vi } from "vitest"
import * as combobox from "../src"

const collection = combobox.collection({ items: ["apple", "banana"] })

beforeEach(() => {
  // Frames run only when advanced, as on a busy page where they come late
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  return () => vi.useRealTimers()
})

function setup() {
  return mountMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: { id: "fruit", collection },
    render(bind) {
      const root = document.createElement("div")
      const control = root.appendChild(document.createElement("div"))
      bind(control, (api) => api.getRootProps())
      const input = control.appendChild(document.createElement("input"))
      bind(input, (api) => api.getInputProps())
      const trigger = control.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps())
      const content = root.appendChild(document.createElement("div"))
      content.scrollTo = () => {}
      bind(content, (api) => api.getContentProps())
      const next = root.appendChild(document.createElement("input"))
      return { root, input, trigger, next }
    },
  })
}

test("opening with the trigger focuses the input", async () => {
  const { send, input, trigger } = setup()
  trigger.focus()
  await send({ type: "TRIGGER.CLICK" })

  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(input)
})

test("opening keeps focus the user moved to another field before the frame", async () => {
  const { send, trigger, next } = setup()
  trigger.focus()
  await send({ type: "TRIGGER.CLICK" })
  next.focus()

  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(next)
})

test("opening keeps a text selection made in the input before the frame", async () => {
  const { send, input, trigger } = setup()
  input.value = "apple"
  trigger.focus()
  await send({ type: "TRIGGER.CLICK" })
  input.focus()
  input.setSelectionRange(0, 2)

  vi.advanceTimersToNextFrame()
  expect([input.selectionStart, input.selectionEnd]).toEqual([0, 2])
})

test("closing keeps focus the user moved to another field before the frame", async () => {
  const { send, input, next } = setup()
  input.focus()
  await send({ type: "INPUT.FOCUS" })
  await send({ type: "INPUT.ARROW_DOWN" })
  vi.advanceTimersToNextFrame()
  await send({ type: "CLOSE" })
  next.focus()

  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(next)
})
