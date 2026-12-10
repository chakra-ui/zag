import * as datePicker from "@zag-js/date-picker"
import { AGENT, type AgentDescriptor, elementOf, labelOf, oneOf, toBoolean, toList } from "./shared"

const parts = datePicker.anatomy.build()

// ISO dates, whatever the picker shows: one, or a list for a range or several
const isoOf = (value: { toString(): string }[]) => {
  const dates = value.map((date) => date.toString())
  if (dates.length === 0) return null
  return dates.length === 1 ? dates[0] : dates
}

export const datePickerAgent: AgentDescriptor<datePicker.Api> = {
  kind: "date-picker",
  machine: datePicker.machine,
  connect: datePicker.connect,
  element: ({ scope }) => elementOf(scope, parts.input) ?? elementOf(scope, parts.root),
  name: ({ scope }) => labelOf(scope, parts.label),
  state: ({ api }) => ({ value: isoOf(api.value) }),
  actions: {
    setValue: ({ api, input }) => {
      const value = datePicker.parse(toList(input))
      api().setValue(value)
      return { key: "value", value: isoOf(value) }
    },
    clear: ({ api }) => {
      api().clearValue({ focus: false })
      return { key: "value", value: null }
    },
    setOpen: ({ api, input }) => api().setOpen(toBoolean(oneOf(input)), AGENT),
  },
}
