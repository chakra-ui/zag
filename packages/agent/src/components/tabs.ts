import * as tabs from "@zag-js/tabs"
import { AGENT, type AgentDescriptor, elementOf, oneOf, sectionHolding, sectionsOf, triggerOf } from "./shared"

const parts = tabs.anatomy.build()

export const tabsAgent: AgentDescriptor<tabs.Api> = {
  kind: "tabs",
  machine: tabs.machine,
  connect: tabs.connect,
  element: ({ scope }) => elementOf(scope, parts.list),
  state: ({ api }) => ({ value: api.value }),
  items: ({ scope }) => sectionsOf(scope, parts.trigger),
  actions: {
    setValue: ({ api, item, input }) => {
      const value = item(oneOf(input)).value
      api().setValue(value, AGENT)
      return { key: "value", value }
    },
  },
  openItem: ({ api, value }) => api.setValue(value, AGENT),
  closed({ api, scope }) {
    const current = api().value
    return sectionsOf(scope, parts.trigger)
      .filter((item) => item.value !== current)
      .map((item) => ({
        label: item.label,
        trigger: triggerOf(scope, parts.trigger, item.value),
        open: () => api().setValue(item.value, AGENT),
        undo: () => current != null && api().setValue(current, AGENT),
      }))
  },
  reveal({ api, scope, target }) {
    const value = sectionHolding(scope, parts.content, target)
    if (value == null || api.value === value) return false
    api.setValue(value, AGENT)
    return true
  },
}
