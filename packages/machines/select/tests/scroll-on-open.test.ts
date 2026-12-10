// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import * as select from "../src"

const collection = select.collection({
  items: ["apple", "banana", "cherry", "grape", "lemon"],
})

let service: VanillaMachine<any> | undefined

const flush = () => Promise.resolve()

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  service?.stop()
  service = undefined
  vi.useRealTimers()
})

function setup(props: Partial<select.Props> = {}) {
  const scrollToIndexFn = vi.fn()
  service = new VanillaMachine(select.machine, { id: "fruit", collection, scrollToIndexFn, ...props })
  service.start()
  const scrolledTo = () => scrollToIndexFn.mock.calls.map(([details]) => details.index)
  return { service, scrollToIndexFn, scrolledTo }
}

describe("@zag-js/select scroll on open", () => {
  test("opening starts at the top, then scrolls to the selected item", async () => {
    const { service, scrolledTo } = setup({ defaultValue: ["grape"] })

    service.send({ type: "TRIGGER.CLICK" })
    await flush()
    vi.advanceTimersToNextFrame()

    expect(scrolledTo()).toEqual([0, 3])
  })

  test("opening with nothing selected only starts at the top", async () => {
    const { service, scrolledTo } = setup()

    service.send({ type: "OPEN" })
    await flush()
    vi.advanceTimersToNextFrame()

    expect(scrolledTo()).toEqual([0])
  })

  test("closing doesn't scroll, so an exit animation shows the list where it was", async () => {
    const { service, scrollToIndexFn } = setup({ defaultValue: ["grape"] })
    service.send({ type: "TRIGGER.CLICK" })
    await flush()
    vi.advanceTimersToNextFrame()
    scrollToIndexFn.mockClear()

    service.send({ type: "CLOSE" })
    await flush()
    vi.advanceTimersToNextFrame()
    vi.advanceTimersToNextFrame()

    expect(scrollToIndexFn).not.toHaveBeenCalled()
  })
})
