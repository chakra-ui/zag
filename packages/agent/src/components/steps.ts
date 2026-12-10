import * as steps from "@zag-js/steps"
import { type AgentDescriptor, elementOf, itemsFrom, oneOf } from "./shared"

const parts = steps.anatomy.build()

export const stepsAgent: AgentDescriptor<steps.Api> = {
  kind: "steps",
  machine: steps.machine,
  connect: steps.connect,
  element: ({ scope }) => elementOf(scope, parts.list),
  state: ({ api }) => ({ value: api.value, complete: api.complete }),
  items: ({ scope }) => itemsFrom(scope, parts.trigger),
  actions: {
    setValue: ({ api, input, item }) => {
      const value = item(oneOf(input)).value
      api().setValue(value)
      return { key: "value", value }
    },
    next: ({ api }) => api().goToNextStep(),
    previous: ({ api }) => api().goToPreviousStep(),
  },
}
