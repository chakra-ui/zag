import type { Scope } from "@zag-js/core"
import * as dialog from "@zag-js/dialog"
import { textOf } from "../dom"
import { AGENT, type AgentDescriptor, elementOf, oneOf, pressIn, toBoolean } from "./shared"

const parts = dialog.anatomy.build()

const dialogContent = (scope: Scope) => elementOf(scope, parts.content)

export const dialogAgent: AgentDescriptor<dialog.Api> = {
  kind: "dialog",
  machine: dialog.machine,
  connect: dialog.connect,
  element: ({ scope }) => dialogContent(scope),
  name: ({ scope }) => textOf(elementOf(scope, parts.title)) || undefined,
  state: ({ api }) => ({ open: api.open }),
  text: ({ scope }) =>
    [textOf(elementOf(scope, parts.title)), textOf(elementOf(scope, parts.description))].filter(Boolean),
  container: ({ scope }) => dialogContent(scope),
  actions: {
    press: ({ input, scope, press }) => pressIn(dialogContent(scope), input, press),
    setOpen: ({ api, input }) => {
      const value = toBoolean(oneOf(input))
      api().setOpen(value, AGENT)
      return { key: "open", value }
    },
  },
}
