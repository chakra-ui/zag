import * as checkbox from "@zag-js/checkbox"
import { nameOf, textOf } from "../dom"
import { type AgentDescriptor, controlOf, elementOf, oneOf, toBoolean } from "./shared"

const parts = checkbox.anatomy.build()

const checkedStateOf = (api: checkbox.Api) => (api.indeterminate ? "indeterminate" : api.checked)
const toCheckedState = (value: unknown) => (value === "indeterminate" ? "indeterminate" : toBoolean(value))

export const checkboxAgent: AgentDescriptor<checkbox.Api> = {
  kind: "checkbox",
  machine: checkbox.machine,
  connect: checkbox.connect,
  element: ({ scope }) => elementOf(scope, parts.root),
  name: ({ scope }) => textOf(elementOf(scope, parts.label)) || nameOf(controlOf(elementOf(scope, parts.root))),
  state: ({ api }) => ({ checked: checkedStateOf(api) }),
  actions: {
    setChecked: ({ api, input }) => {
      const value = toCheckedState(oneOf(input))
      api().setChecked(value)
      return { key: "checked", value }
    },
    toggle: ({ api }) => {
      const value = checkedStateOf(api()) !== true
      api().toggleChecked()
      return { key: "checked", value }
    },
  },
}
