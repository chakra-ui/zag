import * as zagSwitch from "@zag-js/switch"
import { nameOf, textOf } from "../dom"
import { type AgentDescriptor, controlOf, elementOf, oneOf, toBoolean } from "./shared"

const parts = zagSwitch.anatomy.build()

export const switchAgent: AgentDescriptor<zagSwitch.Api> = {
  kind: "switch",
  machine: zagSwitch.machine,
  connect: zagSwitch.connect,
  element: ({ scope }) => elementOf(scope, parts.root),
  name: ({ scope }) => textOf(elementOf(scope, parts.label)) || nameOf(controlOf(elementOf(scope, parts.root))),
  state: ({ api }) => ({ checked: api.checked }),
  actions: {
    setChecked: ({ api, input }) => {
      const value = toBoolean(oneOf(input))
      api().setChecked(value)
      return { key: "checked", value }
    },
    toggle: ({ api }) => {
      const value = !api().checked
      api().toggleChecked()
      return { key: "checked", value }
    },
  },
}
