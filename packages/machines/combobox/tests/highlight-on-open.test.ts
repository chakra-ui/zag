// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import * as combobox from "../src"

const items = ["apple", "banana", "cherry", "grape"]
const collection = combobox.collection({ items, isItemDisabled: (item) => item === "banana" })

function setup(props: Partial<combobox.Props> = {}) {
  return startMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: { id: "fruit", collection, ...props },
  })
}

describe("combobox / highlight on open", () => {
  test("a click skips a disabled selected item", async () => {
    const { api, send } = setup({ multiple: true, defaultValue: ["banana", "grape"] })
    await send({ type: "TRIGGER.CLICK", src: "trigger-click", highlight: "selected" })
    await expect.poll(() => api().highlightedValue).toBe("grape")
  })

  test("ArrowDown highlights the first item when only a disabled item is selected", async () => {
    const { api, send } = setup({ defaultValue: ["banana"] })
    await send({ type: "INPUT.FOCUS" })
    await send({ type: "INPUT.ARROW_DOWN", highlight: "first" })
    await expect.poll(() => api().highlightedValue).toBe("apple")
  })

  test("ArrowUp highlights the last item when only a disabled item is selected", async () => {
    const { api, send } = setup({ defaultValue: ["banana"] })
    await send({ type: "INPUT.FOCUS" })
    await send({ type: "INPUT.ARROW_UP", highlight: "last" })
    await expect.poll(() => api().highlightedValue).toBe("grape")
  })
})
