// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import { collection } from "../src/tree-view.collection"
import { connect } from "../src/tree-view.connect"
import { machine } from "../src/tree-view.machine"
import type { TreeViewProps } from "../src/tree-view.types"

const tree = collection({
  rootNode: {
    value: "root",
    children: [
      { value: "src", children: [{ value: "app.tsx" }] },
      { value: "public", children: [{ value: "logo.svg" }] },
      { value: "package.json" },
    ],
  },
})

function setup(props: Partial<TreeViewProps> = {}) {
  return startMachine({ machine, connect, props: { id: "tree", collection: tree, ...props } })
}

describe("@zag-js/tree-view selection", () => {
  test("api.select keeps one node in single selection", async () => {
    const { api, act } = setup()
    await act(() => api().select(["src", "public"]))
    expect(api().selectedValue).toEqual(["public"])
  })

  test("api.select adds to a multiple selection without duplicates", async () => {
    const { api, act } = setup({ selectionMode: "multiple", defaultSelectedValue: ["src"] })
    await act(() => api().select(["src", "public"]))
    expect(api().selectedValue).toEqual(["src", "public"])
  })

  test("selected nodes don't get aria-current", async () => {
    const { api } = setup({ defaultSelectedValue: ["src"] })
    const props = api().getNodeProps({ node: { value: "src" }, indexPath: [0] }) as Record<string, unknown>
    expect(props["aria-selected"]).toBe(true)
    expect(props["aria-current"]).toBeUndefined()
  })
})

describe("@zag-js/tree-view expand siblings", () => {
  test("expands only the sibling branches", async () => {
    const { api, send } = setup()
    await send({ type: "SIBLINGS.EXPAND", id: "src", src: "keyboard" })
    expect(api().expandedValue).toEqual(["src", "public"])
  })
})
