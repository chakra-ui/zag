// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { normalizeProps, VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/popover.connect"
import { machine } from "../src/popover.machine"
import type { PopoverProps } from "../src/popover.types"

let container: HTMLDivElement
let outside: HTMLButtonElement
let contentButton: HTMLButtonElement

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  container = document.body.appendChild(document.createElement("div"))
  outside = container.appendChild(document.createElement("button"))
})

afterEach(() => {
  container.remove()
  vi.useRealTimers()
})

function mount(props: Partial<PopoverProps> = {}) {
  const service = new VanillaMachine(machine, { id: "test", initialFocusEl: () => contentButton, ...props })
  const api = connect(service.service, normalizeProps)
  const content = container.appendChild(document.createElement("div"))
  // id only: closed content props carry `hidden`, which blocks focus
  content.id = api.getContentProps().id!
  contentButton = content.appendChild(document.createElement("button"))
  outside.focus()
  service.start()
  return service
}

describe("@zag-js/popover pending frames", () => {
  test("opening focuses the content on the next frame", async () => {
    const service = mount()

    service.send({ type: "OPEN" })
    await Promise.resolve()
    vi.advanceTimersToNextFrame()

    expect(document.activeElement).toBe(contentButton)
    service.stop()
  })

  test("stopping in the frame it opened skips the initial focus", async () => {
    const service = mount()

    service.send({ type: "OPEN" })
    await Promise.resolve()
    service.stop()
    vi.advanceTimersToNextFrame()

    expect(document.activeElement).toBe(outside)
  })

  test("closing before the frame skips the initial focus", async () => {
    const service = mount()

    service.send({ type: "OPEN" })
    await Promise.resolve()
    service.send({ type: "CLOSE" })
    await Promise.resolve()
    vi.advanceTimersToNextFrame()

    expect(document.activeElement).not.toBe(contentButton)
    service.stop()
  })
})
