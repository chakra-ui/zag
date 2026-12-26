// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test } from "vitest"
import * as cascadeSelect from "../src"

const collection = cascadeSelect.collection({
  rootNode: {
    value: "root",
    label: "World",
    children: [
      {
        value: "africa",
        label: "Africa",
        children: [
          { value: "kenya", label: "Kenya" },
          { value: "ghana", label: "Ghana", disabled: true },
        ],
      },
      { value: "asia", label: "Asia", disabled: true, children: [{ value: "japan", label: "Japan" }] },
    ],
  },
})

let unmount = () => {}
afterEach(() => unmount())

async function setup(props: Partial<cascadeSelect.Props>) {
  const mounted = mountMachine({
    machine: cascadeSelect.machine,
    connect: cascadeSelect.connect,
    props: { id: "location", collection, ...props },
    render(bind) {
      const root = document.createElement("div")
      const trigger = root.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps())
      const content = root.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      return { root, trigger, content }
    },
  })
  unmount = mounted.unmount
  const { api, act, trigger, content } = mounted
  await act(() => {})

  const click = () => act(() => trigger.click())
  const press = (key: string) =>
    act(() => {
      content.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }))
    })
  return { api, click, press }
}

test("a click highlights the parent of a disabled selected item", async () => {
  const { api, click } = await setup({ defaultValue: [["africa", "ghana"]] })
  await click()
  expect(api().highlightedValue).toEqual(["africa"])
})

test("a click skips a disabled selected item when another is enabled", async () => {
  const { api, click } = await setup({
    multiple: true,
    defaultValue: [
      ["africa", "kenya"],
      ["africa", "ghana"],
    ],
  })
  await click()
  expect(api().highlightedValue).toEqual(["africa", "kenya"])
})

test("a click highlights nothing when the selected item's parent is disabled", async () => {
  const { api, click } = await setup({ defaultValue: [["asia", "japan"]] })
  await click()
  expect(api().highlightedValue).toEqual([])
})

test("Enter keeps a selected item that is disabled", async () => {
  const { api, press } = await setup({
    multiple: true,
    defaultOpen: true,
    defaultValue: [["africa", "ghana"]],
    defaultHighlightedValue: ["africa", "ghana"],
  })
  await press("Enter")
  expect(api().value).toEqual([["africa", "ghana"]])
})

test("Enter chooses an enabled item", async () => {
  const { api, press } = await setup({
    multiple: true,
    defaultOpen: true,
    defaultHighlightedValue: ["africa", "kenya"],
  })
  await press("Enter")
  expect(api().value).toEqual([["africa", "kenya"]])
})

test("Space chooses an enabled item", async () => {
  const { api, press } = await setup({
    multiple: true,
    defaultOpen: true,
    defaultHighlightedValue: ["africa", "kenya"],
  })
  await press(" ")
  expect(api().value).toEqual([["africa", "kenya"]])
})

test("Space keeps a selected item that is disabled", async () => {
  const { api, press } = await setup({
    multiple: true,
    defaultOpen: true,
    defaultValue: [["africa", "ghana"]],
    defaultHighlightedValue: ["africa", "ghana"],
  })
  await press(" ")
  expect(api().value).toEqual([["africa", "ghana"]])
})
