import * as hoverCard from "@zag-js/hover-card"
import { nameOf, textOf } from "../dom"
import { AGENT, type AgentDescriptor, elementOf, oneOf, toBoolean } from "./shared"

const parts = hoverCard.anatomy.build()

export const hoverCardAgent: AgentDescriptor<hoverCard.Api> = {
  kind: "hover-card",
  machine: hoverCard.machine,
  connect: hoverCard.connect,
  element: ({ scope }) => elementOf(scope, parts.trigger),
  name: ({ scope }) => nameOf(elementOf(scope, parts.trigger)),
  state: ({ api }) => ({ open: api.open }),
  text: ({ scope }) => [textOf(elementOf(scope, parts.content))].filter(Boolean),
  actions: {
    // Opens after its delay
    async setOpen({ api, input, waitFor }) {
      const value = toBoolean(oneOf(input))
      api().setOpen(value, AGENT)
      await waitFor((api) => api.open === value)
      return { key: "open", value }
    },
  },
}
