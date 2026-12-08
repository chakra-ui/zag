import * as numberInput from "@zag-js/number-input"
import { type AgentDescriptor, elementOf, inRange, labelOf, oneOf, toNumber } from "./shared"

const parts = numberInput.anatomy.build()

export const numberInputAgent: AgentDescriptor<numberInput.Api> = {
  kind: "number-input",
  machine: numberInput.machine,
  connect: numberInput.connect,
  element: (scope) => elementOf(scope, parts.input),
  name: (scope) => labelOf(scope, parts.label),
  state: (api) => ({ value: api.value }),
  actions: {
    // The input keeps its value within its min and max, so a value it clamps is reported as rejected.
    setValue: ({ api, args, prop }) => {
      const value = inRange(
        toNumber(oneOf(args)),
        Number(prop("min") ?? Number.NEGATIVE_INFINITY),
        Number(prop("max") ?? Number.POSITIVE_INFINITY),
      )
      api().setValue(value)
      return { key: "value", value }
    },
    increment: ({ api }) => api().increment(),
    decrement: ({ api }) => api().decrement(),
    clear: ({ api }) => {
      api().clearValue()
      return { key: "value", value: null }
    },
  },
}
