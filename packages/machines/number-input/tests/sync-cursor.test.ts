// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import { machine } from "../src"

let service: VanillaMachine<any> | undefined

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  service?.stop()
  service = undefined
  vi.useRealTimers()
  document.body.innerHTML = ""
})

function render(options: { shadow?: boolean } = {}) {
  const host = document.createElement("div")
  document.body.append(host)
  const root = options.shadow ? host.attachShadow({ mode: "open" }) : host
  const input = document.createElement("input")
  input.id = "number-input:n:input"
  root.append(input)
  const getRootNode = options.shadow ? () => root as ShadowRoot : undefined
  service = new VanillaMachine(machine, { id: "n", getRootNode })
  service.start()
  return { input }
}

async function type(input: HTMLInputElement, text: string) {
  input.focus()
  service!.send({ type: "INPUT.FOCUS" })
  await Promise.resolve()
  input.value = text
  input.setSelectionRange(text.length, text.length)
  const selection = { start: text.length, end: text.length, value: text }
  service!.send({ type: "INPUT.CHANGE", target: input, hint: "set", selection })
  await Promise.resolve()
}

describe("number-input / sync cursor", () => {
  test("restores the caret where the user typed", async () => {
    const { input } = render()
    await type(input, "12345")

    vi.advanceTimersToNextFrame()
    expect(input.selectionStart).toBe(5)
  })

  test("keeps the caret the user moved before the frame", async () => {
    const { input } = render()
    await type(input, "12345")
    input.setSelectionRange(2, 2)

    vi.advanceTimersToNextFrame()
    expect(input.selectionStart).toBe(2)
  })

  test("keeps the caret the user moved before the frame, in a shadow root", async () => {
    const { input } = render({ shadow: true })
    await type(input, "12345")
    input.setSelectionRange(2, 2)

    vi.advanceTimersToNextFrame()
    expect(input.selectionStart).toBe(2)
  })
})
