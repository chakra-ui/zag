// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test } from "vitest"
import * as tree from "../src"

interface Node {
  value: string
  children?: Node[]
}

const collection = tree.collection<Node>({
  rootNode: {
    value: "root",
    children: [
      { value: "src", children: [{ value: "utils", children: [{ value: "index.ts" }] }] },
      { value: "README.md" },
    ],
  },
})

let unmount = () => {}
afterEach(() => unmount())

function setup() {
  const mounted = mountMachine({
    machine: tree.machine,
    connect: tree.connect,
    props: { id: "files", collection, defaultExpandedValue: ["src", "utils"] },
    render(bind) {
      const root = document.createElement("div")
      bind(root, (api) => api.getTreeProps())

      const addNode = (parent: HTMLElement, node: Node, indexPath: number[]) => {
        const el = parent.appendChild(document.createElement("div"))
        bind(el, (api) => api.getNodeProps({ node, indexPath }))
        if (!node.children) return
        const group = parent.appendChild(document.createElement("div"))
        bind(group, (api) => api.getNodeGroupContentProps({ node, indexPath }))
        node.children.forEach((child, index) => addNode(group, child, [...indexPath, index]))
      }
      collection.rootNode.children!.forEach((node, index) => addNode(root, node, [index]))
      return { root, tree: root }
    },
  })
  unmount = mounted.unmount
  const node = (value: string) => mounted.tree.querySelector<HTMLElement>(`[data-value="${value}"]`)!
  return { ...mounted, node }
}

test("collapsing a branch around the focused node focuses the branch", async () => {
  const { act, api, node } = setup()
  await act(() => node("index.ts").focus())
  await act(() => api().collapse(["src"]))
  // A browser drops focus from a hidden element, jsdom keeps it
  await act(() => node("index.ts").blur())

  expect(document.activeElement).toBe(node("src"))
})
