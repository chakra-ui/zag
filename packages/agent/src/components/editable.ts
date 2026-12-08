import * as editable from "@zag-js/editable"
import { textOf } from "../dom"
import { type AgentDescriptor, elementOf, oneOf, toText } from "./shared"

const parts = editable.anatomy.build()

// A single field: the app owns the text, so a change goes through an edit and its commit, and `onCommit` decides
export const editableAgent: AgentDescriptor<editable.Api> = {
  kind: "editable",
  machine: editable.machine,
  connect: editable.connect,
  element: (scope) => elementOf(scope, parts.preview),
  state: (api, scope) => ({
    value: api.editing ? api.inputValue : textOf(elementOf(scope, parts.preview)),
  }),
  actions: {
    setValue: async ({ api, args }) => {
      const value = toText(oneOf(args))
      if (!api().edit({ text: value })) throw new Error("It can't be edited now.")
      // The edit starts on the machine's next turn
      await Promise.resolve()
      api().commit()
      return { key: "value", value }
    },
  },
}
