// @vitest-environment jsdom

import { afterEach, describe, expect, test } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import * as select from "../src"

const items = ["apple", "banana", "cherry"]
const collection = select.collection({ items, isItemDisabled: (item) => item === "banana" })

let service: VanillaMachine<any> | undefined

afterEach(() => {
  service?.stop()
  service = undefined
  document.body.innerHTML = ""
})

async function send(event: Record<string, any> & { type: string }) {
  service!.send(event)
  await Promise.resolve()
}

const value = () => service!.context.get("value")
const isOpen = () => service!.state.get() === "open"

async function pressKey(el: HTMLElement, key: string) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })
  el.dispatchEvent(event)
  await Promise.resolve()
  return event
}

/** Renders the parts once, so the handlers stay the ones from that render */
function renderParts() {
  const api = select.connect(service!.service as select.Service, normalizeProps)
  const trigger = document.body.appendChild(document.createElement("button"))
  const content = document.body.appendChild(document.createElement("div"))
  spreadProps(trigger, api.getTriggerProps())
  spreadProps(content, api.getContentProps())
  return { trigger, content }
}

/** Opens the list and highlights the item from code */
async function openOn(item: string, props: Partial<select.Props> = {}) {
  service = new VanillaMachine(select.machine, { id: "fruit", collection, defaultValue: ["banana"], ...props })
  service.start()
  await send({ type: "TRIGGER.CLICK" })
  await send({ type: "HIGHLIGHTED_VALUE.SET", value: item })
  return renderParts()
}

describe("@zag-js/select Enter on a disabled item", () => {
  // Focus moves into the list a frame after it opens
  test("Enter on the trigger doesn't remove it while the list is open", async () => {
    const { trigger } = await openOn("banana", { multiple: true })
    await pressKey(trigger, "Enter")

    expect(value()).toEqual(["banana"])
    expect(isOpen()).toBe(true)
  })

  test("Space on the trigger doesn't remove it while the list is open", async () => {
    const { trigger } = await openOn("banana", { multiple: true })
    await pressKey(trigger, " ")

    expect(value()).toEqual(["banana"])
    expect(isOpen()).toBe(true)
  })

  test("doesn't select an item disabled after the last render", async () => {
    const enabled = select.collection({ items })
    const { content } = await openOn("cherry", { collection: enabled })
    service!.updateProps({ collection: select.collection({ items, isItemDisabled: (item) => item === "cherry" }) })
    await pressKey(content, "Enter")

    expect(value()).toEqual(["banana"])
  })

  test("still opens the list from the trigger", async () => {
    service = new VanillaMachine(select.machine, { id: "fruit", collection, highlightedValue: "banana" })
    service.start()
    await send({ type: "TRIGGER.FOCUS" })
    const { trigger } = renderParts()
    await pressKey(trigger, "Enter")

    expect(isOpen()).toBe(true)
  })
})
