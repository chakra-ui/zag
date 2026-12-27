// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import * as select from "../src"

const collection = select.collection({
  items: ["apple", "banana", "cherry", "grape", "lemon"],
  isItemDisabled: (item) => item === "apple" || item === "banana" || item === "lemon",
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
  service = new VanillaMachine(select.machine, { id: "fruit", collection, ...props })
  service.start()
  return service
}

async function send(event: { type: string }) {
  service!.send(event)
  await flush()
}

const highlighted = () => service!.context.get("highlightedValue")

describe("@zag-js/select highlight on open", () => {
  test("a click highlights the selected item", async () => {
    setup({ defaultValue: ["grape"] })
    await send({ type: "TRIGGER.CLICK" })

    expect(highlighted()).toBe("grape")
  })

  test("a click highlights nothing when the selected item is disabled", async () => {
    setup({ defaultValue: ["banana"] })
    await send({ type: "TRIGGER.CLICK" })

    expect(highlighted()).toBe(null)
  })

  test("a click highlights the first selected item that isn't disabled", async () => {
    setup({ multiple: true, defaultValue: ["grape", "banana", "cherry"] })
    await send({ type: "TRIGGER.CLICK" })

    expect(highlighted()).toBe("cherry")
  })

  test("ArrowDown highlights the first enabled item when the selected item is disabled", async () => {
    setup({ defaultValue: ["banana"] })
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ARROW_DOWN" })

    expect(highlighted()).toBe("cherry")
  })

  test("Enter highlights the first enabled item when the selected item is disabled", async () => {
    setup({ defaultValue: ["banana"] })
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ENTER" })

    expect(highlighted()).toBe("cherry")
  })

  test("ArrowUp highlights the last enabled item when the selected item is disabled", async () => {
    setup({ defaultValue: ["banana"] })
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ARROW_UP" })

    expect(highlighted()).toBe("grape")
  })

  test("the selected item is highlighted when the items load after opening", async () => {
    const service = setup({ collection: select.collection<string>({ items: [] }), defaultValue: ["grape"] })
    await send({ type: "TRIGGER.CLICK" })

    service.updateProps({ collection })
    await flush()

    expect(highlighted()).toBe("grape")
  })

  test("ArrowDown highlights the first item when the items load after opening", async () => {
    const service = setup({ collection: select.collection<string>({ items: [] }) })
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ARROW_DOWN" })

    service.updateProps({ collection })
    await flush()

    expect(highlighted()).toBe("cherry")
  })

  test("items that load after the highlight moved leave it alone", async () => {
    const service = setup({ defaultValue: ["cherry"] })
    await send({ type: "TRIGGER.CLICK" })
    await send({ type: "CONTENT.ARROW_DOWN" })

    service.updateProps({ collection: select.collection({ items: ["fig", "cherry", "grape"] }) })
    await flush()

    expect(highlighted()).toBe("grape")
  })

  test("ArrowDown and ArrowUp highlight the selected item when it isn't disabled", async () => {
    setup({ defaultValue: ["grape"] })
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ARROW_DOWN" })
    expect(highlighted()).toBe("grape")

    await send({ type: "CLOSE" })
    await send({ type: "TRIGGER.ARROW_UP" })
    expect(highlighted()).toBe("grape")
  })
})
