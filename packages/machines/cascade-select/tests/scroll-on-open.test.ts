// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { spreadProps, VanillaMachine } from "../../../frameworks/vanilla/src"
import * as cascadeSelect from "../src"

const normalizeProps = createNormalizer((props) => props) as any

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

let service: VanillaMachine<any> | undefined
let container: HTMLDivElement

const flush = () => Promise.resolve()

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  container = document.body.appendChild(document.createElement("div"))
})

afterEach(() => {
  service?.stop()
  service = undefined
  container.remove()
  vi.useRealTimers()
})

function setup() {
  const scrollToIndexFn = vi.fn()
  service = new VanillaMachine(cascadeSelect.machine, { id: "location", collection, scrollToIndexFn })
  service.start()

  // The reset finds the lists in the content
  const api = cascadeSelect.connect(service.service, normalizeProps)
  const content = container.appendChild(document.createElement("div"))
  spreadProps(content, api.getContentProps())
  const list = content.appendChild(document.createElement("div"))
  spreadProps(list, api.getListProps({ item: collection.rootNode, indexPath: [], value: [] }))

  return { service, scrollToIndexFn }
}

describe("@zag-js/cascade-select scroll on open", () => {
  test("opening starts each list at the top", async () => {
    const { service, scrollToIndexFn } = setup()

    service.send({ type: "OPEN" })
    await flush()
    vi.advanceTimersToNextFrame()

    expect(scrollToIndexFn).toHaveBeenCalledWith({ index: 0, immediate: true, depth: 0 })
  })

  test("closing doesn't scroll, so an exit animation shows the lists where they were", async () => {
    const { service, scrollToIndexFn } = setup()
    service.send({ type: "OPEN" })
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
