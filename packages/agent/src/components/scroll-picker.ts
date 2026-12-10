import * as scrollPicker from "@zag-js/scroll-picker"
import { type AgentDescriptor, collectionItems, elementOf, labelOf, oneOf } from "./shared"

const parts = scrollPicker.anatomy.build()

export const scrollPickerAgent: AgentDescriptor<scrollPicker.Api> = {
  kind: "scroll-picker",
  machine: scrollPicker.machine,
  connect: scrollPicker.connect,
  element: ({ scope }) => elementOf(scope, parts.root),
  name: ({ scope }) => labelOf(scope, parts.label),
  state: ({ api }) => ({ value: api.value ?? null }),
  items: ({ api }) => collectionItems(api.collection),
  actions: {
    setValue: ({ api, input, item }) => {
      const value = item(oneOf(input)).value
      api().setValue(value)
      return { key: "value", value }
    },
  },
}
