import * as editable from "@zag-js/editable"
import { textOf } from "../dom"
import { type AgentDescriptor, elementOf, oneOf, toText } from "./shared"

const parts = editable.anatomy.build()

// The app owns the text, so a change goes through an edit and commit, and `onCommit` decides
export const editableAgent: AgentDescriptor<editable.Api> = {
  kind: "editable",
  machine: editable.machine,
  connect: editable.connect,
  element: ({ scope }) => elementOf(scope, parts.preview),
  // The committed text, not the draft
  state: ({ scope }) => ({ value: textOf(elementOf(scope, parts.preview)) }),
  actions: {
    setValue: async ({ api, input, waitFor }) => {
      const value = toText(oneOf(input))
      if (!api().edit({ text: value })) throw new Error("It can't be edited now.")
      // When controlled, editing starts once the app passes `editingValue` back
      if (!(await waitFor((api) => api.editing))) throw new Error("The app didn't start the edit.")
      api().commit()
      return { key: "value", value }
    },
  },
}
