// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import * as listbox from "../src"

// Keeps handler names as written (`onKeyDown`), so tests can call them directly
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
  const { api, act } = startMachine({
    machine: listbox.machine,
    connect: (service) => listbox.connect(service, normalizeProps),
    props: { id: "fruits", collection, selectionMode: "multiple", defaultValue },
  })

  function pressSelectAll() {
    const el = document.createElement("ul")
    document.body.append(el)
    el.addEventListener("keydown", (event) => api().getContentProps().onKeyDown(event))
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "a", ctrlKey: true, metaKey: true, bubbles: true }))
    el.remove()
  }

  return { api, act, pressSelectAll }
}

describe("@zag-js/listbox select all", () => {
  test("selectAll skips disabled options and keeps disabled ones already selected", async () => {
    const { api, act } = setup(["plum"])
    await act(() => api().selectAll())
    expect(api().value).toEqual(["plum", "apple", "cherry"])
  })

  test("Cmd/Ctrl+A matches selectAll", async () => {
    const { api, act, pressSelectAll } = setup(["plum"])
    await act(() => pressSelectAll())
    expect(api().value).toEqual(["plum", "apple", "cherry"])
  })

  test("keeps selected values that are not in the collection", async () => {
    const { api, act } = setup(["kiwi"])
    await act(() => api().selectAll())
    expect(api().value).toEqual(["kiwi", "apple", "cherry"])
  })
})
