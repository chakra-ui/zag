import * as tooltip from "@zag-js/tooltip"
import { textOf } from "../dom"
import { AGENT, type AgentDescriptor, elementOf, oneOf, toBoolean } from "./shared"

const parts = tooltip.anatomy.build()

// Its trigger is often an icon button; as a tooltip part it isn't listed as a plain button, so the tooltip is
export const tooltipAgent: AgentDescriptor<tooltip.Api> = {
  kind: "tooltip",
  machine: tooltip.machine,
  connect: tooltip.connect,
  element: ({ scope }) => elementOf(scope, parts.trigger),
  state: ({ api }) => ({ open: api.open }),
  text: ({ scope }) => [textOf(elementOf(scope, parts.content))].filter(Boolean),
  actions: {
    async press({ scope, press }) {
      const trigger = elementOf(scope, parts.trigger)
      if (!trigger) throw new Error("The tooltip's trigger isn't on the page.")
      await press(trigger)
    },
    // Opens after its delay
    async setOpen({ api, input, waitFor }) {
      const value = toBoolean(oneOf(input))
      api().setOpen(value, AGENT)
      await waitFor((api) => api.open === value)
      return { key: "open", value }
    },
  },
}
