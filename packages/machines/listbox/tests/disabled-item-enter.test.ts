// @vitest-environment jsdom

import { afterEach, describe, expect, test } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import * as listbox from "../src"

const items = ["apple", "banana", "cherry"]
const collection = listbox.collection({ items, isItemDisabled: (item) => item === "banana" })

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

async function pressKey(el: HTMLElement, key: string) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })
  el.dispatchEvent(event)
  await Promise.resolve()
  return event
}

/** Highlights the item from code, then renders the parts once so the handlers stay the ones from that render */
async function highlight(item: string, props: Partial<listbox.Props> = {}) {
  service = new VanillaMachine(listbox.machine, { id: "fruit", collection, ...props })
  service.start()
  await send({ type: "HIGHLIGHTED_VALUE.SET", value: item })
  const api = listbox.connect(service.service as listbox.Service, normalizeProps)
  const input = document.body.appendChild(document.createElement("input"))
  const content = document.body.appendChild(document.createElement("div"))
  spreadProps(input, api.getInputProps())
  spreadProps(content, api.getContentProps())
  return { input, content }
}

describe("@zag-js/listbox Enter on a disabled item", () => {
  test("Enter in the filter input doesn't select it or submit the form", async () => {
    const { input } = await highlight("banana")
    const event = await pressKey(input, "Enter")

    expect(value()).toEqual([])
    expect(event.defaultPrevented).toBe(true)
  })

  test("doesn't select an item disabled after the last render", async () => {
    const { content } = await highlight("cherry", { collection: listbox.collection({ items }) })
    service!.updateProps({ collection: listbox.collection({ items, isItemDisabled: (item) => item === "cherry" }) })
    await pressKey(content, "Enter")

    expect(value()).toEqual([])
  })

  test("still selects an enabled item from the filter input", async () => {
    const { input } = await highlight("cherry")
    await pressKey(input, "Enter")

    expect(value()).toEqual(["cherry"])
  })
})
