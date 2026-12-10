import * as navigationMenu from "@zag-js/navigation-menu"
import { AGENT, type AgentDescriptor, elementOf, itemsFrom, oneOf } from "./shared"

const parts = navigationMenu.anatomy.build()

export const navigationMenuAgent: AgentDescriptor<navigationMenu.Api> = {
  kind: "navigation-menu",
  machine: navigationMenu.machine,
  connect: navigationMenu.connect,
  element: ({ scope }) => elementOf(scope, parts.root),
  state: ({ api }) => ({ open: api.value || null }),
  items: ({ scope }) => itemsFrom(scope, parts.trigger),
  actions: {
    open: ({ api, input, item }) => {
      const value = item(oneOf(input)).value
      api().setValue(value, AGENT)
      return { key: "open", value }
    },
    close: ({ api }) => {
      api().setValue("", AGENT)
      return { key: "open", value: null }
    },
  },
}
