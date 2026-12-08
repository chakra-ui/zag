import * as tabs from "@zag-js/tabs"
import { AGENT, type AgentDescriptor, oneOf, partOf, sectionHolding, sectionsOf, triggerOf } from "./shared"

export const tabsAgent: AgentDescriptor<tabs.Api> = {
  kind: "tabs",
  machine: tabs.machine,
  connect: tabs.connect,
  element: (scope) => partOf(scope, "tabs-list"),
  state: (api) => ({ value: api.value }),
  items: (_api, scope) => sectionsOf(scope, "tabs-trigger"),
  actions: {
    setValue: ({ api, item, args }) => {
      const value = item(oneOf(args)).value
      api().setValue(value, AGENT)
      return { key: "value", value }
    },
  },
  openItem: (api, value) => api.setValue(value, AGENT),
  closed(api, scope) {
    const current = api().value
    return sectionsOf(scope, "tabs-trigger")
      .filter((item) => item.value !== current)
      .map((item) => ({
        label: item.label,
        trigger: triggerOf(scope, "tabs-trigger", item.value),
        open: () => api().setValue(item.value, AGENT),
        undo: () => current != null && api().setValue(current, AGENT),
      }))
  },
  reveal(api, scope, target) {
    const value = sectionHolding(scope, target)
    if (value == null || api.value === value) return false
    api.setValue(value, AGENT)
    return true
  },
}
