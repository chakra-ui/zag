import * as combobox from "@zag-js/combobox"
import {
  AGENT,
  type AgentDescriptor,
  collectionItems,
  elementOf,
  labelOf,
  labelsOf,
  listOf,
  oneOf,
  toBoolean,
  toText,
} from "./shared"

const parts = combobox.anatomy.build()

export const comboboxAgent: AgentDescriptor<combobox.Api> = {
  kind: "combobox",
  machine: combobox.machine,
  connect: combobox.connect,
  element: ({ scope }) => elementOf(scope, parts.input),
  name: ({ scope }) => labelOf(scope, parts.label),
  state: ({ api }) => ({ value: labelsOf(api.collection, api.value) }),
  // Only what it offers now: a filtering app offers more after a search
  items: ({ api }) => collectionItems(api.collection),
  actions: {
    setValue: ({ api, input, item }) => {
      const picked = listOf(input).map((arg) => item(arg))
      api().setValue(picked.map((one) => one.value))
      return { key: "value", value: picked.map((one) => one.label).join(", ") }
    },
    // Typed into the input, so a filtering app offers the matches
    search: ({ api, input }) => {
      api().setInputValue(toText(oneOf(input)), AGENT)
      api().setOpen(true, AGENT)
    },
    clear: ({ api }) => {
      api().clearValue()
      return { key: "value", value: "" }
    },
    setOpen: ({ api, input }) => api().setOpen(toBoolean(oneOf(input)), AGENT),
  },
}
