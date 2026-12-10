// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "../../../frameworks/vanilla/src"
import { collection, connect, machine, type Props } from "../src"

const fruits = collection({
  items: ["apple", "banana", "cherry", "grape", "lemon"],
})

let service: VanillaMachine<any> | undefined
let container: HTMLDivElement

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  container = document.body.appendChild(document.createElement("div"))
})

afterEach(() => {
  service?.stop()
  service = undefined
  container.remove()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function setup(props: Partial<Props> = {}) {
  const scrollToIndexFn = vi.fn()
  service = new VanillaMachine(machine, { id: "fruit", collection: fruits, scrollToIndexFn, ...props })
  service.start()

  // Placement needs the trigger and positioner
  const api = connect(service.service, normalizeProps)
  const trigger = container.appendChild(document.createElement("button"))
  spreadProps(trigger, api.getTriggerProps())
  const positioner = container.appendChild(document.createElement("div"))
  spreadProps(positioner, api.getPositionerProps())

  const scrolledTo = () => scrollToIndexFn.mock.calls.map(([details]) => details.index)
  return { service, scrollToIndexFn, scrolledTo }
}

// The placement is deferred a frame, then computed asynchronously
async function settlePlacement() {
  vi.advanceTimersToNextFrame()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe("@zag-js/select scroll on open", () => {
  test("opening scrolls once the list is placed: the top, then the selected item", async () => {
    const { service, scrolledTo } = setup({ defaultValue: ["grape"] })

    await service.send({ type: "TRIGGER.CLICK" })
    expect(scrolledTo()).toEqual([])

    await settlePlacement()

    expect(scrolledTo()).toEqual([0, 3])
  })

  test("opening with nothing selected starts at the top", async () => {
    const { service, scrolledTo } = setup()

    await service.send({ type: "TRIGGER.CLICK" })
    await settlePlacement()

    expect(scrolledTo()).toEqual([0])
  })

  test("repositioning while open doesn't scroll again", async () => {
    const { service, scrollToIndexFn } = setup({ defaultValue: ["grape"] })
    await service.send({ type: "TRIGGER.CLICK" })
    await settlePlacement()
    scrollToIndexFn.mockClear()

    window.dispatchEvent(new Event("resize"))
    await settlePlacement()

    expect(scrollToIndexFn).not.toHaveBeenCalled()
  })

  test("closing doesn't scroll, so an exit animation shows the list where it was", async () => {
    const { service, scrollToIndexFn } = setup({ defaultValue: ["grape"] })
    await service.send({ type: "TRIGGER.CLICK" })
    await settlePlacement()
    scrollToIndexFn.mockClear()

    await service.send({ type: "CLOSE" })
    await settlePlacement()

    expect(scrollToIndexFn).not.toHaveBeenCalled()
  })
})
