// @vitest-environment jsdom

import { afterEach, describe, expect, test, vi } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import * as combobox from "../src"

const items = ["apple", "banana", "cherry"]
const collection = combobox.collection({ items, isItemDisabled: (item) => item === "banana" })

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
}

/** Renders the parts once, so the handlers stay the ones from that render. The item is a link */
function renderParts(item: string) {
  const api = combobox.connect(service!.service as combobox.Service, normalizeProps)
  const input = document.body.appendChild(document.createElement("input"))
  const content = document.body.appendChild(document.createElement("div"))
  const link = content.appendChild(document.createElement("a"))
  link.href = `/${item}`
  spreadProps(input, api.getInputProps())
  spreadProps(content, api.getContentProps())
  spreadProps(link, api.getItemProps({ item }))
  return input
}

/** Opens the list and highlights the item from code */
async function openOn(item: string, props: Partial<combobox.Props> = {}) {
  service = new VanillaMachine(combobox.machine, { id: "fruit", collection, ...props })
  service.start()
  await send({ type: "TRIGGER.CLICK", highlight: "selected" })
  await send({ type: "HIGHLIGHTED_VALUE.SET", value: item })
  return renderParts(item)
}

describe("@zag-js/combobox Enter on a disabled item", () => {
  test("doesn't follow its link", async () => {
    const navigate = vi.fn()
    const input = await openOn("banana", { navigate })
    await pressKey(input, "Enter")

    expect(navigate).not.toHaveBeenCalled()
  })

  test("doesn't select an item disabled after the last render", async () => {
    const navigate = vi.fn()
    const input = await openOn("cherry", { collection: combobox.collection({ items }), navigate })
    service!.updateProps({ collection: combobox.collection({ items, isItemDisabled: (item) => item === "cherry" }) })
    await pressKey(input, "Enter")

    expect(value()).toEqual([])
    expect(navigate).not.toHaveBeenCalled()
  })

  test("still selects an enabled item and follows its link", async () => {
    const navigate = vi.fn()
    const input = await openOn("cherry", { navigate })
    await pressKey(input, "Enter")

    expect(value()).toEqual(["cherry"])
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ value: "cherry" }))
  })
})
