// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import * as select from "../src"

const items = ["apple", "banana", "cherry"]
const collection = select.collection({ items, isItemDisabled: (item) => item === "banana" })
const cherryDisabled = select.collection({ items, isItemDisabled: (item) => item === "cherry" })

function setup(props: Partial<select.Props> = {}) {
  return startMachine({
    machine: select.machine,
    connect: select.connect,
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

describe("select / Enter on a disabled item", () => {
  async function openOn(item: string, props: Partial<select.Props> = {}) {
    const machine = setup({ multiple: true, defaultValue: ["banana"], ...props })
    await machine.send({ type: "TRIGGER.CLICK" })
    await machine.act(() => machine.api().setHighlightedValue(item))
    return machine
  }

  // Focus moves into the list a frame after it opens
  test("Enter on the trigger doesn't remove it while the list is open", async () => {
    const { api, act } = await openOn("banana")
    const props = api().getTriggerProps()
    await act(() => press(document.createElement("button"), props, "Enter"))

    expect(api().value).toEqual(["banana"])
    expect(api().open).toBe(true)
  })

  test("Space on the trigger doesn't remove it while the list is open", async () => {
    const { api, act } = await openOn("banana")
    const props = api().getTriggerProps()
    await act(() => press(document.createElement("button"), props, " "))

    expect(api().value).toEqual(["banana"])
    expect(api().open).toBe(true)
  })

  test("doesn't select an item disabled after the last render", async () => {
    const { api, act, setProps } = await openOn("cherry", { collection: select.collection({ items }) })
    const props = api().getContentProps()
    await setProps({ collection: cherryDisabled })
    await act(() => press(document.createElement("div"), props, "Enter"))

    expect(api().value).toEqual(["banana"])
  })

  test("still opens the list from the trigger", async () => {
    const { api, act, send } = setup({ highlightedValue: "banana" })
    await send({ type: "TRIGGER.FOCUS" })
    const props = api().getTriggerProps()
    await act(() => press(document.createElement("button"), props, "Enter"))

    expect(api().open).toBe(true)
  })
})
