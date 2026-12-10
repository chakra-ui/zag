import * as accordion from "@zag-js/accordion"
import { AGENT, type AgentDescriptor, elementOf, listOf, oneOf, sectionHolding, sectionsOf, triggerOf } from "./shared"

const parts = accordion.anatomy.build()

export const accordionAgent: AgentDescriptor<accordion.Api> = {
  kind: "accordion",
  machine: accordion.machine,
  connect: accordion.connect,
  element: ({ scope }) => elementOf(scope, parts.root),
  state: ({ api }) => ({ value: api.value }),
  items: ({ scope }) => sectionsOf(scope, parts.itemTrigger),
  actions: {
    open: ({ api, item, input }) => {
      const value = item(oneOf(input)).value
      const next = api().value.includes(value) ? api().value : [...api().value, value]
      api().setValue(next, AGENT)
      return { key: "value", value: next, holds: (open) => (open as string[]).includes(value) }
    },
    close: ({ api, item, input }) => {
      const value = item(oneOf(input)).value
      const next = api().value.filter((open) => open !== value)
      api().setValue(next, AGENT)
      return { key: "value", value: next, holds: (open) => !(open as string[]).includes(value) }
    },
    setValue: ({ api, input, item }) => {
      const value = listOf(input).map((arg) => item(arg).value)
      api().setValue(value, AGENT)
      return { key: "value", value }
    },
  },
  openItem: ({ api, value }) => {
    if (!api.value.includes(value)) api.setValue([...api.value, value], AGENT)
  },
  closed({ api, scope }) {
    const current = api().value
    return sectionsOf(scope, parts.itemTrigger)
      .filter((item) => !current.includes(item.value))
      .map((item) => ({
        label: item.label,
        trigger: triggerOf(scope, parts.itemTrigger, item.value),
        open: () => api().setValue([...api().value.filter((open) => open !== item.value), item.value], AGENT),
        undo: () => api().setValue(current, AGENT),
      }))
  },
  reveal({ api, scope, target }) {
    const value = sectionHolding(scope, parts.itemContent, target)
    if (value == null || api.value.includes(value)) return false
    api.setValue([...api.value, value], AGENT)
    return true
  },
}
