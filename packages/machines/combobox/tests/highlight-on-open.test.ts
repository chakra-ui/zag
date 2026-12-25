// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import * as combobox from "../src"

const collection = combobox.collection({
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

function setup(props: Partial<combobox.Props> = {}) {
  service = new VanillaMachine(combobox.machine, { id: "fruit", collection, ...props })
  service.start()
  return service
}

async function send(event: { type: string; highlight?: "first" | "last" | "selected" }) {
  service!.send(event)
  await flush()
}

const highlighted = () => service!.context.get("highlightedValue")

describe("@zag-js/combobox highlight on open", () => {
  test("a trigger click highlights the selected item", async () => {
    setup({ defaultValue: ["grape"] })
    await send({ type: "TRIGGER.CLICK", highlight: "selected" })

    expect(highlighted()).toBe("grape")
  })

  test("a trigger click highlights nothing when the selected item is disabled", async () => {
    setup({ defaultValue: ["banana"] })
    await send({ type: "TRIGGER.CLICK", highlight: "selected" })

    expect(highlighted()).toBe(null)
  })

  test("a trigger click highlights the first selected item that isn't disabled", async () => {
    setup({ multiple: true, defaultValue: ["grape", "banana", "cherry"] })
    await send({ type: "TRIGGER.CLICK", highlight: "selected" })

    expect(highlighted()).toBe("cherry")
  })

  test("ArrowDown highlights the first enabled item when the selected item is disabled", async () => {
    setup({ defaultValue: ["banana"] })
    await send({ type: "INPUT.FOCUS" })
    await send({ type: "INPUT.ARROW_DOWN", highlight: "first" })

    expect(highlighted()).toBe("cherry")
  })

  test("ArrowUp highlights the last enabled item when the selected item is disabled", async () => {
    setup({ defaultValue: ["banana"] })
    await send({ type: "INPUT.FOCUS" })
    await send({ type: "INPUT.ARROW_UP", highlight: "last" })

    expect(highlighted()).toBe("grape")
  })

  test("ArrowDown highlights the selected item when it isn't disabled", async () => {
    setup({ defaultValue: ["grape"] })
    await send({ type: "INPUT.FOCUS" })
    await send({ type: "INPUT.ARROW_DOWN", highlight: "first" })

    expect(highlighted()).toBe("grape")
  })
})
