import * as slider from "@zag-js/slider"
import { type AgentDescriptor, elementOf, inRange, labelOf, toNumber } from "./shared"

const parts = slider.anatomy.build()

// One thumb reads as a number, a range as a list
const valueOf = (value: number[]) => (value.length === 1 ? value[0] : value)

export const sliderAgent: AgentDescriptor<slider.Api> = {
  kind: "slider",
  machine: slider.machine,
  connect: slider.connect,
  element: ({ scope }) => elementOf(scope, parts.root),
  name: ({ scope }) => labelOf(scope, parts.label),
  state: ({ api }) => ({ value: valueOf(api.value) }),
  actions: {
    setValue: ({ api, input }) => {
      const thumbs = api().value.length
      const value = (Array.isArray(input) ? input : [input]).map(toNumber)
      if (value.length !== thumbs) {
        throw new Error(
          `Takes ${thumbs === 1 ? "one number" : `${thumbs} numbers, one per thumb`}, not ${value.length}.`,
        )
      }
      value.forEach((one) => inRange(one, api().getThumbMin(0), api().getThumbMax(thumbs - 1)))
      api().setValue(value)
      return { key: "value", value: valueOf(value) }
    },
    increment: ({ api, input }) => api().increment(input === undefined ? 0 : toNumber(input)),
    decrement: ({ api, input }) => api().decrement(input === undefined ? 0 : toNumber(input)),
  },
}
