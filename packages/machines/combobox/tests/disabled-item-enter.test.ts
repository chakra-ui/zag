// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { describe, expect, test, vi } from "vitest"
import * as combobox from "../src"

const items = ["apple", "banana", "cherry"]
const collection = combobox.collection({ items, isItemDisabled: (item) => item === "banana" })
const cherryDisabled = combobox.collection({ items, isItemDisabled: (item) => item === "cherry" })

/** Mounts a list with the item as a link */
function mount(item: string, props: Partial<combobox.Props>) {
  return mountMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: { id: "fruit", collection, autoHighlight: false, ...props },
    render(bind) {
      const root = document.createElement("div")
      const link = root.appendChild(document.createElement("a"))
      link.href = `/${item}`
      bind(root, (api) => api.getListProps())
      bind(link, (api) => api.getItemProps({ item }))
      return { root }
    },
  })
}

/** Presses a key on an element that has only the given props' key handler */
function press(el: HTMLElement, props: Record<string, any>, key: string) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })
  el.addEventListener("keydown", props.onkeydown, { once: true })
  el.dispatchEvent(event)
  return event
}

describe("combobox / Enter on a disabled item", () => {
  async function openOn(item: string, props: Partial<combobox.Props> = {}) {
    const machine = mount(item, props)
    await machine.send({ type: "INPUT.FOCUS" })
    await machine.send({ type: "TRIGGER.CLICK", src: "trigger-click", highlight: "selected" })
    await machine.act(() => machine.api().setHighlightedValue(item))
    return machine
  }

  test("doesn't follow its link", async () => {
    const navigate = vi.fn()
    const { api, act } = await openOn("banana", { navigate })
    const props = api().getInputProps()
    await act(() => press(document.createElement("input"), props, "Enter"))

    expect(navigate).not.toHaveBeenCalled()
  })

  test("doesn't select an item disabled after the last render", async () => {
    const navigate = vi.fn()
    const { api, act, setProps } = await openOn("cherry", { collection: combobox.collection({ items }), navigate })
    const props = api().getInputProps()
    await setProps({ collection: cherryDisabled })
    await act(() => press(document.createElement("input"), props, "Enter"))

    expect(api().value).toEqual([])
    expect(navigate).not.toHaveBeenCalled()
  })

  test("still selects an enabled item and follows its link", async () => {
    const navigate = vi.fn()
    const { api, act } = await openOn("cherry", { navigate })
    const props = api().getInputProps()
    await act(() => press(document.createElement("input"), props, "Enter"))

    expect(api().value).toEqual(["cherry"])
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ value: "cherry" }))
  })
})
