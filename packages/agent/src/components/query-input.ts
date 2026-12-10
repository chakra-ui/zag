import * as queryInput from "@zag-js/query-input"
import { type AgentDescriptor, elementOf, labelOf, oneOf, toText } from "./shared"

const parts = queryInput.anatomy.build()

// Suggestions go in at the caret, so an agent writes the whole query instead
export const queryInputAgent: AgentDescriptor<queryInput.Api> = {
  kind: "query-input",
  machine: queryInput.machine,
  connect: queryInput.connect,
  element: ({ scope }) => elementOf(scope, parts.input),
  name: ({ scope }) => labelOf(scope, parts.label),
  state: ({ api }) => ({ value: api.value }),
  actions: {
    setValue: ({ api, args }) => {
      const value = toText(oneOf(args))
      api().setValue(value)
      return { key: "value", value }
    },
    clear: ({ api }) => {
      api().clear()
      return { key: "value", value: "" }
    },
    submit: ({ api }) => api().submit(),
  },
}
