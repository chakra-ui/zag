// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import * as listbox from "../src"

const normalizeProps = createNormalizer((props) => props) as any

const collection = listbox.collection({
  items: [
    { label: "Apple", value: "apple" },
    { label: "Banana", value: "banana", disabled: true },
    { label: "Cherry", value: "cherry" },
    { label: "Plum", value: "plum", disabled: true },
  ],
})

function setup(defaultValue: string[]) {
  const service = new VanillaMachine(listbox.machine, {
    id: "fruits",
    collection,
    selectionMode: "multiple",
    defaultValue,
  })
  service.start()
  const api = () => listbox.connect(service.service, normalizeProps)

  function pressSelectAll() {
    const el = document.createElement("ul")
    document.body.append(el)
    el.addEventListener("keydown", (event) => api().getContentProps().onKeyDown(event))
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "a", ctrlKey: true, metaKey: true, bubbles: true }))
    el.remove()
  }

  return { api, pressSelectAll }
}

describe("@zag-js/listbox select all", () => {
  test("selectAll skips disabled options and keeps disabled ones already selected", async () => {
    const { api } = setup(["plum"])
    api().selectAll()
    await Promise.resolve()
    expect(api().value).toEqual(["plum", "apple", "cherry"])
  })

  test("Cmd/Ctrl+A matches selectAll", async () => {
    const { api, pressSelectAll } = setup(["plum"])
    pressSelectAll()
    await Promise.resolve()
    expect(api().value).toEqual(["plum", "apple", "cherry"])
  })

  test("keeps selected values that are not in the collection", async () => {
    const { api } = setup(["kiwi"])
    api().selectAll()
    await Promise.resolve()
    expect(api().value).toEqual(["kiwi", "apple", "cherry"])
  })
})
