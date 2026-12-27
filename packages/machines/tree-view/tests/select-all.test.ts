// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, describe, expect, test, vi } from "vitest"
import { spreadProps, VanillaMachine } from "@zag-js/vanilla"
import * as treeView from "../src"

const normalizeProps = createNormalizer((props) => props) as any

const collection = treeView.collection({
  rootNode: {
    value: "root",
    label: "Root",
    children: [
      { value: "package.json", label: "package.json" },
      { value: "readme.md", label: "readme.md" },
    ],
  },
})

function setup(props: Partial<treeView.Props>) {
  const service = new VanillaMachine(treeView.machine, { id: "tree", collection, ...props })
  service.start()
  const api = () => treeView.connect(service.service, normalizeProps)

  const treeEl = document.body.appendChild(document.createElement("div"))
  spreadProps(treeEl, api().getTreeProps())
  const itemEl = treeEl.appendChild(document.createElement("div"))
  spreadProps(itemEl, api().getItemProps({ node: collection.findNode("package.json")!, indexPath: [0] }))

  const press = async (init: KeyboardEventInit) => {
    const event = new KeyboardEvent("keydown", { key: "a", bubbles: true, cancelable: true, ...init })
    itemEl.dispatchEvent(event)
    await Promise.resolve()
    return event
  }
  return { api, press }
}

afterEach(() => {
  document.body.innerHTML = ""
  vi.restoreAllMocks()
})

describe("@zag-js/tree-view select all", () => {
  test("ctrl + a selects every node", async () => {
    const { api, press } = setup({ selectionMode: "multiple" })
    const event = await press({ ctrlKey: true })
    expect(event.defaultPrevented).toBe(true)
    expect(api().selectedValue).toEqual(["package.json", "readme.md"])
  })

  test("cmd + a selects every node on macOS", async () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel")
    const { api, press } = setup({ selectionMode: "multiple" })
    await press({ metaKey: true })
    expect(api().selectedValue).toEqual(["package.json", "readme.md"])
  })

  test("leaves the shortcut to the browser with single selection", async () => {
    const { api, press } = setup({ selectionMode: "single" })
    const event = await press({ ctrlKey: true })
    expect(event.defaultPrevented).toBe(false)
    expect(api().selectedValue).toEqual([])
  })
})
