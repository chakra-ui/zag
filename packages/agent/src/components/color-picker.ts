import * as colorPicker from "@zag-js/color-picker"
import { AGENT, type AgentDescriptor, elementOf, labelOf, oneOf, toBoolean, toText } from "./shared"

const parts = colorPicker.anatomy.build()

// Compares colors across formats, like #ff0000 and rgb(255, 0, 0)
const sameColor = (a: unknown, b: string) => {
  try {
    return colorPicker.parse(String(a)).isEqual(colorPicker.parse(b))
  } catch {
    return false
  }
}

export const colorPickerAgent: AgentDescriptor<colorPicker.Api> = {
  kind: "color-picker",
  machine: colorPicker.machine,
  connect: colorPicker.connect,
  element: ({ scope }) => elementOf(scope, parts.control) ?? elementOf(scope, parts.root),
  name: ({ scope }) => labelOf(scope, parts.label),
  state: ({ api }) => ({ value: api.valueAsString }),
  actions: {
    setValue: ({ api, input }) => {
      const value = toText(oneOf(input))
      try {
        colorPicker.parse(value)
      } catch {
        throw new Error(`"${value}" isn't a color. Use one like #ff0000 or rgb(255, 0, 0).`)
      }
      api().setValue(value)
      return { key: "value", value, holds: (committed) => sameColor(committed, value) }
    },
    setOpen: ({ api, input }) => api().setOpen(toBoolean(oneOf(input)), AGENT),
  },
}
