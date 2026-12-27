// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import { collection } from "../src"
import { connect } from "../src/combobox.connect"
import { machine } from "../src/combobox.machine"

let combobox: VanillaMachine<any> | undefined

beforeEach(() => {
  // Frames run only when advanced, as on a busy page where they come late
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  combobox?.stop()
  combobox = undefined
  vi.useRealTimers()
  document.body.innerHTML = ""
})

function render() {
  const items = collection({ items: ["apple", "banana"] })
  combobox = new VanillaMachine(machine, { id: "fruit", collection: items })
  const api = connect(combobox.service, normalizeProps)
  const root = document.body.appendChild(document.createElement("div"))
  const input = root.appendChild(document.createElement("input"))
  const trigger = root.appendChild(document.createElement("button"))
  const content = document.body.appendChild(document.createElement("div"))
  const next = document.body.appendChild(document.createElement("input"))
  spreadProps(root, api.getRootProps())
  spreadProps(input, api.getInputProps())
  spreadProps(trigger, api.getTriggerProps())
  spreadProps(content, api.getContentProps())
  content.scrollTo = () => {}
  combobox.start()
  return { input, trigger, next }
}

async function send(event: Record<string, unknown>) {
  combobox!.send(event as any)
  await Promise.resolve()
}

describe("combobox / focus when the list opens", () => {
  test("focuses the input", async () => {
    const { input, trigger } = render()
    trigger.focus()
    await send({ type: "TRIGGER.CLICK" })

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(input)
  })

  test("keeps focus the user moved to another field before the frame", async () => {
    const { trigger, next } = render()
    trigger.focus()
    await send({ type: "TRIGGER.CLICK" })
    next.focus()

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(next)
  })

  test("keeps a text selection made in the input before the frame", async () => {
    const { input, trigger } = render()
    input.value = "apple"
    trigger.focus()
    await send({ type: "TRIGGER.CLICK" })
    input.focus()
    input.setSelectionRange(0, 2)

    vi.advanceTimersToNextFrame()
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 2])
  })
})

describe("combobox / focus when the list closes", () => {
  async function openFromInput(input: HTMLInputElement) {
    input.focus()
    await send({ type: "INPUT.FOCUS" })
    await send({ type: "INPUT.ARROW_DOWN" })
    vi.advanceTimersToNextFrame()
  }

  test("focuses the input", async () => {
    const { input, trigger } = render()
    await openFromInput(input)
    // A click on the trigger can take focus before it closes the list
    trigger.focus()
    await send({ type: "CLOSE" })

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(input)
  })

  test("keeps focus the user moved to another field before the frame", async () => {
    const { input, next } = render()
    await openFromInput(input)
    await send({ type: "CLOSE" })
    next.focus()

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(next)
  })
})
