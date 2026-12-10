import * as select from "@zag-js/select"
import { AGENT, type AgentDescriptor, elementOf, listOf, oneOf, toBoolean } from "./shared"

const parts = select.anatomy.build()

export const selectAgent: AgentDescriptor<select.Api> = {
  kind: "select",
  machine: select.machine,
  connect: select.connect,
  element: ({ scope }) => elementOf(scope, parts.trigger),
  state: ({ api }) => ({ value: api.valueAsString }),
  items: ({ api }) =>
    api.collection.items.map((item: unknown) => ({
      value: api.collection.getItemValue(item) ?? "",
      label: api.collection.stringifyItem(item) ?? "",
    })),
  actions: {
    setValue: ({ api, input, item }) => {
      const picked = listOf(input).map((arg) => item(arg))
      // setValue takes no reason
      api().setValue(picked.map((one) => one.value))
      return { key: "value", value: picked.map((one) => one.label).join(", ") }
    },
    setOpen: ({ api, input }) => api().setOpen(toBoolean(oneOf(input)), AGENT),
  },
}
