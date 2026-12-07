// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/combobox.connect"
import { machine } from "../src/combobox.machine"
import type { Props } from "../src/combobox.types"

let container: HTMLDivElement
let outside: HTMLButtonElement
let input: HTMLInputElement
let combobox: VanillaMachine<any> | undefined

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  container = document.body.appendChild(document.createElement("div"))
  outside = container.appendChild(document.createElement("button"))
})

afterEach(() => {
  combobox?.stop()
  combobox = undefined
  container.remove()
  vi.useRealTimers()
})

function mount(props: Partial<Props> = {}) {
  const root = container.appendChild(document.createElement("div"))
  input = root.appendChild(document.createElement("input"))
  combobox = new VanillaMachine(machine, { id: "test", ...props })
  const api = connect(combobox.service, normalizeProps)
  spreadProps(root, api.getRootProps())
  spreadProps(input, api.getInputProps())
  outside.focus()
  combobox.start()
  return combobox
}

describe("@zag-js/combobox initial focus", () => {
  test("mounting open keeps focus where it is", () => {
    const service = mount({ defaultOpen: true })
    vi.advanceTimersToNextFrame()

    expect(service.service.state.hasTag("open")).toBe(true)
    expect(document.activeElement).toBe(outside)
  })

  test("mounting with a controlled open keeps focus where it is", () => {
    const service = mount({ open: true })
    vi.advanceTimersToNextFrame()

    expect(service.service.state.hasTag("open")).toBe(true)
    expect(document.activeElement).toBe(outside)
  })

  test("mounting open with autoFocus focuses the input", () => {
    mount({ defaultOpen: true, autoFocus: true })
    vi.advanceTimersToNextFrame()

    expect(document.activeElement).toBe(input)
  })

  test("opening through the api focuses the input", async () => {
    const service = mount()
    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(outside)

    service.send({ type: "OPEN" })
    await Promise.resolve()
    vi.advanceTimersToNextFrame()

    expect(document.activeElement).toBe(input)
  })

  test("clicking the trigger focuses the input", async () => {
    const service = mount()
    vi.advanceTimersToNextFrame()

    service.send({ type: "TRIGGER.CLICK" })
    await Promise.resolve()
    vi.advanceTimersToNextFrame()

    expect(document.activeElement).toBe(input)
  })

  test("stopping the machine cancels a pending focus", () => {
    const service = mount({ defaultOpen: true, autoFocus: true })
    service.stop()
    vi.advanceTimersToNextFrame()

    expect(document.activeElement).toBe(outside)
  })
})
