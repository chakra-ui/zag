import * as treeView from "@zag-js/tree-view"
import { type AgentDescriptor, type AgentItem, elementOf, labelOf, listOf } from "./shared"

const parts = treeView.anatomy.build()

// Refuses an item with no children, which can't open or close
function branches(api: treeView.Api, items: AgentItem[]) {
  for (const item of items) {
    const node = api.collection.findNode(item.value)
    if (!node || !api.collection.isBranchNode(node)) throw new Error(`${item.label} has no children to open or close.`)
  }
  return items.map((item) => item.value)
}

export const treeViewAgent: AgentDescriptor<treeView.Api> = {
  kind: "tree-view",
  machine: treeView.machine,
  connect: treeView.connect,
  element: ({ scope }) => elementOf(scope, parts.tree),
  name: ({ scope }) => labelOf(scope, parts.label),
  state: ({ api }) => ({ value: api.selectedValue, expanded: api.expandedValue }),
  items: ({ api }) =>
    api.collection.getValues().map((value) => ({ value, label: api.collection.stringify(value) ?? value })),
  actions: {
    select: ({ api, input, item }) => {
      const value = listOf(input).map((arg) => item(arg).value)
      api().setSelectedValue(value)
      return { key: "value", value }
    },
    // Opens the given branches and the ones above them
    expand: ({ api, input, item }) => {
      const values = branches(
        api(),
        listOf(input).map((arg) => item(arg)),
      )
      for (const value of values) api().expandParent(value)
      api().expand(values)
      return {
        key: "expanded",
        value: values,
        holds: (open) => values.every((one) => (open as string[]).includes(one)),
      }
    },
    collapse: ({ api, input, item }) => {
      const values = branches(
        api(),
        listOf(input).map((arg) => item(arg)),
      )
      api().collapse(values)
      return {
        key: "expanded",
        value: values,
        holds: (open) => values.every((one) => !(open as string[]).includes(one)),
      }
    },
  },
}
