import * as slider from "@zag-js/slider"
import { type AgentDescriptor, elementOf, inRange, labelOf, toNumber } from "./shared"

const parts = slider.anatomy.build()

// One thumb reads as a number, a range as a list.
const valueOf = (value: number[]) => (value.length === 1 ? value[0] : value)

export const sliderAgent: AgentDescriptor<slider.Api> = {
  kind: "slider",
  machine: slider.machine,
  connect: slider.connect,
  element: (scope) => elementOf(scope, parts.root),
  name: (scope) => labelOf(scope, parts.label),
  state: (api) => ({ value: valueOf(api.value) }),
  actions: {
    // The slider keeps its value within its min, max and step, so a value it rounds is reported as rejected.
    // One number per thumb, each within the slider's range.
    setValue: ({ api, args }) => {
      const thumbs = api().value.length
      const value = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args).map(toNumber)
      if (value.length !== thumbs) {
        throw new Error(
          `Takes ${thumbs === 1 ? "one number" : `${thumbs} numbers, one per thumb`}, not ${value.length}.`,
        )
      }
      value.forEach((one) => inRange(one, api().getThumbMin(0), api().getThumbMax(thumbs - 1)))
      api().setValue(value)
      return { key: "value", value: valueOf(value) }
    },
    increment: ({ api, args }) => api().increment(args.length ? toNumber(args[0]) : 0),
    decrement: ({ api, args }) => api().decrement(args.length ? toNumber(args[0]) : 0),
  },
}
