import * as autocomplete from "@zag-js/autocomplete"
import { AGENT, type AgentDescriptor, collectionItems, elementOf, labelOf, oneOf, toBoolean, toText } from "./shared"

const parts = autocomplete.anatomy.build()

// Free text with suggestions: the value is whatever is typed, and a suggestion is one way to fill it
export const autocompleteAgent: AgentDescriptor<autocomplete.Api> = {
  kind: "autocomplete",
  machine: autocomplete.machine,
  connect: autocomplete.connect,
  element: ({ scope }) => elementOf(scope, parts.input),
  name: ({ scope }) => labelOf(scope, parts.label),
  state: ({ api }) => ({ value: api.value }),
  // Only what it suggests now: a filtering app suggests more after a search
  items: ({ api }) => collectionItems(api.collection),
  actions: {
    setValue: ({ api, args }) => {
      const value = toText(oneOf(args))
      api().setValue(value)
      return { key: "value", value }
    },
    select: ({ api, args, item }) => api().selectValue(item(oneOf(args)).value),
    // Typed into the input, so a filtering app suggests the matches
    search: ({ api, args }) => {
      api().setValue(toText(oneOf(args)))
      api().setOpen(true, AGENT)
    },
    clear: ({ api }) => {
      api().clearValue()
      return { key: "value", value: "" }
    },
    setOpen: ({ api, args }) => api().setOpen(toBoolean(oneOf(args)), AGENT),
  },
}
