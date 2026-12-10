import * as segmentedControl from "@zag-js/segmented-control"
import { type AgentDescriptor, elementOf, itemsFrom, labelOf, oneOf } from "./shared"

const parts = segmentedControl.anatomy.build()

export const segmentedControlAgent: AgentDescriptor<segmentedControl.Api> = {
  kind: "segmented-control",
  machine: segmentedControl.machine,
  connect: segmentedControl.connect,
  element: ({ scope }) => elementOf(scope, parts.root),
  name: ({ scope }) => labelOf(scope, parts.label),
  state: ({ api }) => ({ value: api.value ?? null }),
  items: ({ scope }) => itemsFrom(scope, parts.item),
  actions: {
    setValue: ({ api, input, item }) => {
      const value = item(oneOf(input)).value
      api().setValue(value)
      return { key: "value", value }
    },
    clear: ({ api }) => {
      api().clearValue()
      return { key: "value", value: null }
    },
  },
}
