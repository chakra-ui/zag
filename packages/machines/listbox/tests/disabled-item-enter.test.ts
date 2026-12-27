// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import * as listbox from "../src"

const items = ["apple", "banana", "cherry"]
const collection = listbox.collection({ items, isItemDisabled: (item) => item === "banana" })
const cherryDisabled = listbox.collection({ items, isItemDisabled: (item) => item === "cherry" })

function setup(props: Partial<listbox.Props> = {}) {
  return startMachine({
    machine: listbox.machine,
    connect: listbox.connect,
    props: { id: "fruit", collection, ...props },
  })
}

/** Presses a key on an element that has only the given props' key handler */
function press(el: HTMLElement, props: Record<string, any>, key: string) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })
  el.addEventListener("keydown", props.onkeydown, { once: true })
  el.dispatchEvent(event)
  return event
}

describe("listbox / Enter on a disabled item", () => {
  async function highlight(item: string, props: Partial<listbox.Props> = {}) {
    const machine = setup(props)
    await machine.act(() => machine.api().setHighlightedValue(item))
    return machine
  }

  test("Enter in the filter input doesn't select it or submit the form", async () => {
    const { api, act } = await highlight("banana")
    const props = api().getInputProps()
    const event = await act(() => press(document.createElement("input"), props, "Enter"))

    expect(api().value).toEqual([])
    expect(event.defaultPrevented).toBe(true)
  })

  test("still selects an enabled item from the filter input", async () => {
    const { api, act } = await highlight("cherry")
    const props = api().getInputProps()
    await act(() => press(document.createElement("input"), props, "Enter"))

    expect(api().value).toEqual(["cherry"])
  })

  test("doesn't select an item disabled after the last render", async () => {
    const { api, act, setProps } = await highlight("cherry", { collection: listbox.collection({ items }) })
    const props = api().getContentProps()
    await setProps({ collection: cherryDisabled })
    await act(() => press(document.createElement("div"), props, "Enter"))

    expect(api().value).toEqual([])
  })
})
