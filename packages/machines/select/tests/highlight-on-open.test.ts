// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import * as select from "../src"

const items = ["apple", "banana", "cherry", "grape"]
const collection = select.collection({ items, isItemDisabled: (item) => item === "banana" })

function setup(props: Partial<select.Props> = {}) {
  return startMachine({
    machine: select.machine,
    connect: select.connect,
    props: { id: "fruit", collection, ...props },
  })
}

describe("select / highlight on open", () => {
  test("a click skips a disabled selected item", async () => {
    const { api, send } = setup({ multiple: true, defaultValue: ["banana", "grape"] })
    await send({ type: "TRIGGER.CLICK" })
    expect(api().highlightedValue).toBe("grape")
  })

  test("a click highlights nothing when only a disabled item is selected", async () => {
    const { api, send } = setup({ defaultValue: ["banana"] })
    await send({ type: "TRIGGER.CLICK" })
    expect(api().highlightedValue).toBe(null)
  })

  test("ArrowDown highlights the first item when only a disabled item is selected", async () => {
    const { api, send } = setup({ defaultValue: ["banana"] })
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ARROW_DOWN" })
    expect(api().highlightedValue).toBe("apple")
  })

  test("ArrowUp highlights the last item when only a disabled item is selected", async () => {
    const { api, send } = setup({ defaultValue: ["banana"] })
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ARROW_UP" })
    expect(api().highlightedValue).toBe("grape")
  })

  test("the selected item is highlighted when the items load after opening", async () => {
    const { api, send, setProps } = setup({
      collection: select.collection<string>({ items: [] }),
      defaultValue: ["grape"],
    })
    await send({ type: "TRIGGER.CLICK" })
    await setProps({ collection })
    expect(api().highlightedValue).toBe("grape")
  })

  test("typing on the closed trigger skips a disabled item", async () => {
    const { api, send } = setup()
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.TYPEAHEAD", key: "b" })
    expect(api().value).toEqual([])
  })

  test("typing on the closed trigger chooses an enabled item", async () => {
    const { api, send } = setup()
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.TYPEAHEAD", key: "c" })
    expect(api().value).toEqual(["cherry"])
  })
})
