// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import * as combobox from "../src"

const collection = combobox.collection({
  items: ["apple", "banana", "cherry", "grape", "lemon"],
})

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  vi.useRealTimers()
})

function setup(props: Partial<combobox.Props> = {}) {
  const scrollToIndexFn = vi.fn()
  const { send } = startMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: { id: "fruit", collection, scrollToIndexFn, ...props },
  })
  scrollToIndexFn.mockClear()
  const scrolledTo = () => scrollToIndexFn.mock.calls.map(([details]) => details.index)
  return { send, scrollToIndexFn, scrolledTo }
}

describe("@zag-js/combobox scroll on open", () => {
  test("opening starts at the top, then scrolls to the selected item", async () => {
    const { send, scrolledTo } = setup({ defaultValue: ["grape"] })

    await send({ type: "TRIGGER.CLICK" })
    vi.advanceTimersToNextFrame()

    expect(scrolledTo()).toEqual([0, 3])
  })

  test("closing doesn't scroll, so an exit animation shows the list where it was", async () => {
    const { send, scrollToIndexFn } = setup({ defaultValue: ["grape"] })
    await send({ type: "TRIGGER.CLICK" })
    vi.advanceTimersToNextFrame()
    scrollToIndexFn.mockClear()

    await send({ type: "CLOSE" })
    vi.advanceTimersToNextFrame()
    vi.advanceTimersToNextFrame()

    expect(scrollToIndexFn).not.toHaveBeenCalled()
  })
})
