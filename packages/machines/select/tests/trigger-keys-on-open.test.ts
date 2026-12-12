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
  // Frames only run when advanced, so the content hasn't taken focus yet and keys come from the trigger
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  service?.stop()
  service = undefined
  vi.useRealTimers()
  document.body.innerHTML = ""
})

function setup(props: { defaultOpen?: boolean } = {}) {
  service = new VanillaMachine(select.machine, { id: "fruit", collection, ...props })
  service.start()
  return service
}

function renderTriggerAndContent() {
  const trigger = document.createElement("button")
  trigger.id = "select:fruit:trigger"
  const content = document.createElement("div")
  content.id = "select:fruit:content"
  content.tabIndex = 0
  // jsdom has no element scrolling
  content.scrollTo = () => {}
  document.body.append(trigger, content)
  return { trigger, content }
}

async function send(event: { type: string; key?: string }) {
  service!.send(event)
  await flush()
}

const highlighted = () => service!.context.get("highlightedValue")
const value = () => service!.context.get("value")
const isOpen = () => service!.service.state.hasTag("open")

describe("select / trigger keys before the content takes focus", () => {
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

  test("Home and End highlight the first and last items", async () => {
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

  test("keys act on the list when open by default and the trigger has focus", async () => {
    setup({ defaultOpen: true })
    await send({ type: "TRIGGER.ARROW_DOWN" })
    expect(highlighted()).toBe("apple")

    await send({ type: "TRIGGER.ENTER" })
    expect(value()).toEqual(["apple"])
  })
})

describe("select / initial focus frame", () => {
  test("focuses the content on the next frame", async () => {
    const { content } = renderTriggerAndContent()
    setup()
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ENTER" })

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(content)
  })

  test("closing before the frame keeps focus off the content", async () => {
    const { trigger } = renderTriggerAndContent()
    setup()
    trigger.focus()
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ENTER" })
    await send({ type: "TRIGGER.CLICK" })
    expect(isOpen()).toBe(false)

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(trigger)
  })

  test("stopping before the frame keeps focus off the content", async () => {
    const { trigger } = renderTriggerAndContent()
    setup()
    trigger.focus()
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ENTER" })
    service!.stop()
    service = undefined

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(trigger)
  })
})
