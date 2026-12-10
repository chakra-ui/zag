import * as collapsible from "@zag-js/collapsible"
import { nameOf } from "../dom"
import { AGENT, type AgentDescriptor, elementOf, oneOf, toBoolean } from "./shared"

const parts = collapsible.anatomy.build()

export const collapsibleAgent: AgentDescriptor<collapsible.Api> = {
  kind: "collapsible",
  machine: collapsible.machine,
  connect: collapsible.connect,
  element: ({ scope }) => elementOf(scope, parts.trigger),
  name: ({ scope }) => nameOf(elementOf(scope, parts.trigger)),
  state: ({ api }) => ({ open: api.open }),
  actions: {
    setOpen: ({ api, input }) => {
      const value = toBoolean(oneOf(input))
      api().setOpen(value, AGENT)
      return { key: "open", value }
    },
  },
  closed({ api, scope }) {
    const trigger = elementOf(scope, parts.trigger)
    if (api().open || !trigger) return []
    return [
      {
        label: nameOf(trigger) ?? "",
        trigger,
        open: () => api().setOpen(true, AGENT),
        undo: () => api().setOpen(false, AGENT),
      },
    ]
  },
  reveal({ api, scope, target }) {
    if (api.open || !elementOf(scope, parts.content)?.contains(target)) return false
    api.setOpen(true, AGENT)
    return true
  },
}
