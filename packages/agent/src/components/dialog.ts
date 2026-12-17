import type { Scope } from "@zag-js/core"
import * as dialog from "@zag-js/dialog"
import { textOf } from "../dom"
import { AGENT, type AgentDescriptor, contentOrTrigger, elementOf, oneOf, pressIn, toBoolean } from "./shared"

const parts = dialog.anatomy.build()

const dialogContent = (scope: Scope) => elementOf(scope, parts.content)

export const dialogAgent: AgentDescriptor<dialog.Api> = {
  kind: "dialog",
  machine: dialog.machine,
  connect: dialog.connect,
  // Its trigger while closed, so an agent can open it from there
  element: ({ scope }) => contentOrTrigger(scope, parts.content, parts.trigger),
  // Its title, or its trigger's text while closed
  name: ({ scope }) => textOf(elementOf(scope, parts.title)) || textOf(elementOf(scope, parts.trigger)) || undefined,
  state: ({ api }) => ({ open: api.open }),
  text: ({ scope }) =>
    [textOf(elementOf(scope, parts.title)), textOf(elementOf(scope, parts.description))].filter(Boolean),
  container: ({ scope }) => dialogContent(scope),
  actions: {
    // Opens it first when closed. A press with no button is its trigger's, which only opens it.
    async press({ api, input, scope, press, waitFor }) {
      if (!api().open) {
        api().setOpen(true, AGENT)
        await waitFor((api) => api.open)
        if (input === undefined || input === "") return { key: "open", value: true }
      }
      await pressIn(dialogContent(scope), input, press)
    },
    setOpen: ({ api, input }) => {
      const value = toBoolean(oneOf(input))
      api().setOpen(value, AGENT)
      return { key: "open", value }
    },
  },
}
