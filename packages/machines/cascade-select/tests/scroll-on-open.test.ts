// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import * as cascadeSelect from "../src"

const collection = cascadeSelect.collection({
  rootNode: {
    value: "root",
    label: "World",
    children: [
      { value: "africa", label: "Africa", children: [{ value: "kenya", label: "Kenya" }] },
      { value: "asia", label: "Asia", children: [{ value: "japan", label: "Japan" }] },
    ],
  },
})

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  vi.useRealTimers()
})

function setup() {
  const scrollToIndexFn = vi.fn()
  const { send } = mountMachine({
    machine: cascadeSelect.machine,
    connect: (service, normalize) => cascadeSelect.connect(service, normalize),
    props: { id: "location", collection, scrollToIndexFn },
    render(bind) {
      const root = document.createElement("div")
      const content = root.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      const list = content.appendChild(document.createElement("div"))
      bind(list, (api) => api.getListProps({ item: collection.rootNode, indexPath: [], value: [] }))
      return { root }
    },
  })
  return { send, scrollToIndexFn }
}

describe("@zag-js/cascade-select scroll on open", () => {
  test("opening starts each list at the top", async () => {
    const { send, scrollToIndexFn } = setup()

    await send({ type: "OPEN" })
    vi.advanceTimersToNextFrame()

    expect(scrollToIndexFn).toHaveBeenCalledWith({ index: 0, immediate: true, depth: 0 })
  })

  test("closing doesn't scroll, so an exit animation shows the lists where they were", async () => {
    const { send, scrollToIndexFn } = setup()
    await send({ type: "OPEN" })
    vi.advanceTimersToNextFrame()
    scrollToIndexFn.mockClear()

    await send({ type: "CLOSE" })
    vi.advanceTimersToNextFrame()
    vi.advanceTimersToNextFrame()

    expect(scrollToIndexFn).not.toHaveBeenCalled()
  })
})
