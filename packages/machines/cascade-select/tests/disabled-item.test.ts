// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, expect, test } from "vitest"
import { spreadProps, VanillaMachine } from "@zag-js/vanilla"
import * as cascadeSelect from "../src"

const normalizeProps = createNormalizer((props) => props) as any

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

let service: VanillaMachine<any> | undefined
let content: HTMLElement

afterEach(() => {
  service?.stop()
  service = undefined
  content.remove()
})

async function setup(props: Partial<cascadeSelect.Props>) {
  const machine = new VanillaMachine(cascadeSelect.machine, { id: "location", collection, ...props })
  service = machine
  machine.start()
  await Promise.resolve()

  const api = () => cascadeSelect.connect(machine.service, normalizeProps)
  content = document.body.appendChild(document.createElement("div"))
  spreadProps(content, api().getContentProps())

  const click = async () => {
    machine.service.send({ type: "TRIGGER.CLICK" })
    await Promise.resolve()
  }
  const press = async (key: string) => {
    content.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }))
    await Promise.resolve()
  }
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
