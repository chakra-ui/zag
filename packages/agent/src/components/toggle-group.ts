import * as toggleGroup from "@zag-js/toggle-group"
import { type AgentDescriptor, elementOf, itemsFrom, listOf, oneOf } from "./shared"

const parts = toggleGroup.anatomy.build()

export const toggleGroupAgent: AgentDescriptor<toggleGroup.Api> = {
  kind: "toggle-group",
  machine: toggleGroup.machine,
  connect: toggleGroup.connect,
  element: ({ scope }) => elementOf(scope, parts.root),
  state: ({ api }) => ({ value: api.value }),
  items: ({ scope }) => itemsFrom(scope, parts.item),
  actions: {
    setValue: ({ api, input, item }) => {
      const value = listOf(input).map((arg) => item(arg).value)
      api().setValue(value)
      return { key: "value", value }
    },
    // Toggles one item, like the user would
    toggle: ({ api, input, item }) => {
      const value = item(oneOf(input)).value
      const on = api().value.includes(value)
      api().setValue(on ? api().value.filter((one) => one !== value) : [...api().value, value])
      return { key: "value", value, holds: (committed) => (committed as string[]).includes(value) !== on }
    },
  },
}
