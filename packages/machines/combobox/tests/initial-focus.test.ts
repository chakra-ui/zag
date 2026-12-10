// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { connect } from "../src/combobox.connect"
import { machine } from "../src/combobox.machine"
import type { ComboboxProps } from "../src/combobox.types"

let outside: HTMLButtonElement

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  outside = document.body.appendChild(document.createElement("button"))
  outside.focus()
})

afterEach(() => {
  outside.remove()
  vi.useRealTimers()
})

function mount(props: Partial<ComboboxProps> = {}) {
  return mountMachine({
    machine,
    connect: (service, normalize) => connect(service, normalize),
    props: { id: "test", ...props },
    render(bind) {
      const root = document.createElement("div")
      const input = root.appendChild(document.createElement("input"))
      bind(root, (api) => api.getRootProps())
      bind(input, (api) => api.getInputProps())
      return { root, input }
    },
  })
}

describe("@zag-js/combobox initial focus", () => {
  test("mounting open keeps focus where it is", () => {
    const { service } = mount({ defaultOpen: true })
    vi.advanceTimersToNextFrame()

    expect(service.service.state.hasTag("open")).toBe(true)
    expect(document.activeElement).toBe(outside)
  })

  test("mounting with a controlled open keeps focus where it is", () => {
    const { service } = mount({ open: true })
    vi.advanceTimersToNextFrame()

    expect(service.service.state.hasTag("open")).toBe(true)
    expect(document.activeElement).toBe(outside)
  })

  test("mounting open with autoFocus focuses the input", () => {
    const { input } = mount({ defaultOpen: true, autoFocus: true })
    vi.advanceTimersToNextFrame()

    expect(document.activeElement).toBe(input)
  })

  test("stopping the machine cancels a pending focus", () => {
    const { service } = mount({ defaultOpen: true, autoFocus: true })
    // Stop only the machine: the harness `stop` also removes the input, which would pass on its own
    service.stop()
    vi.advanceTimersToNextFrame()

    expect(document.activeElement).toBe(outside)
  })
})
