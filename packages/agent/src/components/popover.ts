import * as popover from "@zag-js/popover"
import { textOf } from "../dom"
import { AGENT, type AgentDescriptor, elementOf, oneOf, pressIn, toBoolean } from "./shared"

const parts = popover.anatomy.build()

export const popoverAgent: AgentDescriptor<popover.Api> = {
  kind: "popover",
  machine: popover.machine,
  connect: popover.connect,
  element: ({ scope }) => elementOf(scope, parts.trigger),
  name: ({ scope }) => textOf(elementOf(scope, parts.title)) || undefined,
  state: ({ api }) => ({ open: api.open }),
  text: ({ scope }) =>
    [textOf(elementOf(scope, parts.title)), textOf(elementOf(scope, parts.description))].filter(Boolean),
  container: ({ scope }) => elementOf(scope, parts.content),
  actions: {
    async press({ api, input, scope, press, waitFor }) {
      if (!api().open) api().setOpen(true, AGENT)
      await waitFor((api) => api.open)
      await pressIn(elementOf(scope, parts.content), input, press)
    },
    setOpen: ({ api, input }) => {
      const value = toBoolean(oneOf(input))
      api().setOpen(value, AGENT)
      return { key: "open", value }
    },
  },
}
