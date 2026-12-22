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

function render(props: Record<string, unknown> = {}) {
  const items = collection({ items: ["apple", "banana"] })
  combobox = new VanillaMachine(machine, { id: "fruit", collection: items, ...props })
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

  test("focuses the input when opening from the focused state", async () => {
    const { input, trigger } = render()
    trigger.focus()
    await send({ type: "INPUT.FOCUS" })
    await send({ type: "TRIGGER.CLICK" })

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(input)
  })

  test("does not focus the input when the list closes before the frame", async () => {
    const { trigger } = render()
    trigger.focus()
    await send({ type: "TRIGGER.CLICK" })
    await send({ type: "TRIGGER.CLICK" })

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(trigger)
  })

  test("does not focus the input when interacting outside closes the list before the frame", async () => {
    const { trigger } = render()
    trigger.focus()
    await send({ type: "TRIGGER.CLICK" })
    await send({ type: "LAYER.INTERACT_OUTSIDE", restoreFocus: false })

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(trigger)
  })

  test("does not pull focus back when the input blurs before the frame", async () => {
    const { input, trigger } = render()
    trigger.focus()
    await send({ type: "TRIGGER.CLICK" })
    input.focus()
    await send({ type: "INPUT.BLUR" })
    trigger.focus()

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(trigger)
  })

  test("does not focus the input after blur following a value clear", async () => {
    const { trigger } = render()
    trigger.focus()
    await send({ type: "VALUE.CLEAR" })
    await send({ type: "INPUT.BLUR" })

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(trigger)
  })

  test("does not focus the input when a controlled parent closes before the frame", async () => {
    const { trigger } = render({ open: false })
    trigger.focus()
    await send({ type: "TRIGGER.CLICK" })
    await send({ type: "CONTROLLED.CLOSE" })

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(trigger)
  })

  test("keeps focus that arrives on the trigger before an autoFocus frame", async () => {
    const { trigger } = render({ autoFocus: true })
    trigger.focus()
    await send({ type: "INPUT.FOCUS", src: "trigger" })

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(trigger)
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
