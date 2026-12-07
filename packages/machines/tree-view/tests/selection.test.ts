// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { collection } from "../src/tree-view.collection"
import { connect } from "../src/tree-view.connect"
import { machine } from "../src/tree-view.machine"
import type { TreeViewProps } from "../src/tree-view.types"

const normalizeProps = createNormalizer((props) => props) as any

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
  const service = new VanillaMachine(machine, { id: "tree", collection: tree, ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  return { api, send: service.send }
}

/** Runs an api call and waits for the machine to handle it */
async function act<T>(fn: () => T): Promise<T> {
  const result = fn()
  await new Promise((resolve) => setTimeout(resolve, 0))
  return result
}

describe("@zag-js/tree-view selection", () => {
  test("api.select keeps one node in single selection", async () => {
    const { api } = setup()
    await act(() => api().select(["src", "public"]))
    expect(api().selectedValue).toEqual(["public"])
  })

  test("api.select adds to a multiple selection without duplicates", async () => {
    const { api } = setup({ selectionMode: "multiple", defaultSelectedValue: ["src"] })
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
    await act(() => send({ type: "SIBLINGS.EXPAND", id: "src", src: "keyboard" }))
    expect(api().expandedValue).toEqual(["src", "public"])
  })
})
