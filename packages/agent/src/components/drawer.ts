import * as drawer from "@zag-js/drawer"
import { textOf } from "../dom"
import { AGENT, type AgentDescriptor, contentOrTrigger, elementOf, oneOf, pressIn, toBoolean } from "./shared"

const parts = drawer.anatomy.build()

export const drawerAgent: AgentDescriptor<drawer.Api> = {
  kind: "drawer",
  machine: drawer.machine,
  connect: drawer.connect,
  element: ({ scope }) => contentOrTrigger(scope, parts.content, parts.trigger),
  // Its title, or its trigger's text while closed
  name: ({ scope }) => textOf(elementOf(scope, parts.title)) || textOf(elementOf(scope, parts.trigger)) || undefined,
  state: ({ api }) => ({ open: api.open }),
  text: ({ scope }) =>
    [textOf(elementOf(scope, parts.title)), textOf(elementOf(scope, parts.description))].filter(Boolean),
  container: ({ scope }) => elementOf(scope, parts.content),
  actions: {
    // Opens it first when closed. A press with no button is its trigger's, which only opens it.
    async press({ api, input, scope, press, waitFor }) {
      if (!api().open) {
        api().setOpen(true, AGENT)
        await waitFor((api) => api.open)
        if (input === undefined || input === "") return { key: "open", value: true }
      }
      await pressIn(elementOf(scope, parts.content), input, press)
    },
    setOpen: ({ api, input }) => {
      const value = toBoolean(oneOf(input))
      api().setOpen(value, AGENT)
      return { key: "open", value }
    },
  },
}
