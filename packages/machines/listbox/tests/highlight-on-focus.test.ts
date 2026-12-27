// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import * as listbox from "../src"

const items = ["apple", "banana", "cherry", "grape"]
const collection = listbox.collection({ items, isItemDisabled: (item) => item === "banana" })

function setup(props: Partial<listbox.Props> = {}) {
  return startMachine({
    machine: listbox.machine,
    connect: listbox.connect,
    props: { id: "fruit", collection, ...props },
  })
}

describe("listbox / highlight on focus", () => {
  test("skips a disabled selected item", async () => {
    const { api, send } = setup({ selectionMode: "multiple", defaultValue: ["banana", "grape"] })
    await send({ type: "CONTENT.FOCUS" })
    expect(api().highlightedValue).toBe("grape")
  })

  test("highlights the first item when only a disabled item is selected", async () => {
    const { api, send } = setup({ defaultValue: ["banana"] })
    await send({ type: "CONTENT.FOCUS" })
    expect(api().highlightedValue).toBe("apple")
  })

  test("highlights nothing when every item is disabled", async () => {
    const { api, send } = setup({
      collection: listbox.collection({ items, isItemDisabled: () => true }),
      defaultValue: ["banana"],
    })
    await send({ type: "CONTENT.FOCUS" })
    expect(api().highlightedValue).toBe(null)
  })

  test("the selected item is highlighted when the items load after focus", async () => {
    const { api, send, setProps } = setup({
      collection: listbox.collection<string>({ items: [] }),
      defaultValue: ["grape"],
    })
    await send({ type: "CONTENT.FOCUS" })
    await setProps({ collection })
    expect(api().highlightedValue).toBe("grape")
  })

  test("highlights the selected item", async () => {
    const { api, send } = setup({ defaultValue: ["cherry"] })
    await send({ type: "CONTENT.FOCUS" })
    expect(api().highlightedValue).toBe("cherry")
  })
})
