// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { collection, connect, machine, type Props } from "../src"

const fruits = collection({
  items: ["apple", "banana", "cherry", "grape", "lemon"],
})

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
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function setup(props: Partial<Props> = {}) {
  const scrollToIndexFn = vi.fn()
  const select = mountMachine({
    machine,
    connect: (service, normalize) => connect(service, normalize),
    props: { id: "fruit", collection: fruits, scrollToIndexFn, ...props },
    render(bind) {
      const root = document.createElement("div")
      bind(root.appendChild(document.createElement("button")), (api) => api.getTriggerProps())
      bind(root.appendChild(document.createElement("div")), (api) => api.getPositionerProps())
      return { root }
    },
  })

  const scrolledTo = () => scrollToIndexFn.mock.calls.map(([details]) => details.index)
  return { ...select, scrollToIndexFn, scrolledTo }
}

// The placement is deferred a frame, then computed asynchronously
async function settlePlacement() {
  vi.advanceTimersToNextFrame()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe("@zag-js/select scroll on open", () => {
  test("opening scrolls once the list is placed: the top, then the selected item", async () => {
    const { send, scrolledTo } = setup({ defaultValue: ["grape"] })

    await send({ type: "TRIGGER.CLICK" })
    expect(scrolledTo()).toEqual([])

    await settlePlacement()

    expect(scrolledTo()).toEqual([0, 3])
  })

  test("opening with nothing selected starts at the top", async () => {
    const { send, scrolledTo } = setup()

    await send({ type: "TRIGGER.CLICK" })
    await settlePlacement()

    expect(scrolledTo()).toEqual([0])
  })

  test("repositioning while open doesn't scroll again", async () => {
    const { send, scrollToIndexFn } = setup({ defaultValue: ["grape"] })
    await send({ type: "TRIGGER.CLICK" })
    await settlePlacement()
    scrollToIndexFn.mockClear()

    window.dispatchEvent(new Event("resize"))
    await settlePlacement()

    expect(scrollToIndexFn).not.toHaveBeenCalled()
  })

  test("closing doesn't scroll, so an exit animation shows the list where it was", async () => {
    const { send, scrollToIndexFn } = setup({ defaultValue: ["grape"] })
    await send({ type: "TRIGGER.CLICK" })
    await settlePlacement()
    scrollToIndexFn.mockClear()

    await send({ type: "CLOSE" })
    await settlePlacement()

    expect(scrollToIndexFn).not.toHaveBeenCalled()
  })
})
