// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import * as select from "../src"

const collection = select.collection({
  items: ["apple", "banana", "cherry", "grape", "lemon"],
})

let service: VanillaMachine<any> | undefined

const flush = () => Promise.resolve()

beforeEach(() => {
  // Frames never run, so the content never takes focus: every key below reaches the machine from the trigger.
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

async function send(event: { type: string; key?: string }) {
  service!.send(event)
  await flush()
}

const highlighted = () => service!.context.get("highlightedValue")
const value = () => service!.context.get("value")
const isOpen = () => service!.service.state.hasTag("open")

describe("@zag-js/select trigger keys before the content takes focus", () => {
  test("Enter, ArrowDown, Enter selects the second item", async () => {
    setup()
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ENTER" })
    expect(highlighted()).toBe("apple")

    await send({ type: "TRIGGER.ARROW_DOWN" })
    expect(highlighted()).toBe("banana")

    await send({ type: "TRIGGER.ENTER" })
    expect(value()).toEqual(["banana"])
    expect(isOpen()).toBe(false)
  })

  test("ArrowUp moves the highlight back", async () => {
    setup()
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ARROW_DOWN" })
    await send({ type: "TRIGGER.ARROW_DOWN" })
    await send({ type: "TRIGGER.ARROW_DOWN" })
    expect(highlighted()).toBe("cherry")

    await send({ type: "TRIGGER.ARROW_UP" })
    expect(highlighted()).toBe("banana")
  })

  test("Home and End move the highlight to the ends", async () => {
    setup()
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ENTER" })

    await send({ type: "TRIGGER.END" })
    expect(highlighted()).toBe("lemon")

    await send({ type: "TRIGGER.HOME" })
    expect(highlighted()).toBe("apple")
  })

  test("typeahead highlights the matching item without selecting it", async () => {
    setup()
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ENTER" })

    await send({ type: "TRIGGER.TYPEAHEAD", key: "g" })
    expect(highlighted()).toBe("grape")
    expect(value()).toEqual([])
    expect(isOpen()).toBe(true)
  })
})
