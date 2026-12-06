import { createMachine, memo } from "@zag-js/core"
import type { ProgressSchema } from "./progress.types"
import { getClampedValue, getPercent, isFiniteNumber } from "./progress.utils"

export const machine = createMachine<ProgressSchema>({
  props({ props }) {
    const min = props.min ?? 0
    const max = props.max ?? 100
    return {
      orientation: "horizontal",
      ...props,
      max,
      min,
      value: props.value === undefined ? min : props.value,
      formatOptions: {
        style: "percent",
        ...props.formatOptions,
      },
    }
  },

  initialState() {
    return "idle"
  },

  computed: {
    isIndeterminate: ({ prop }) => !isFiniteNumber(prop("value")),
    clampedValue: ({ prop }) => getClampedValue(prop("value"), prop("min"), prop("max")),
    percent: ({ computed, prop }) => getPercent(computed("clampedValue"), prop("min"), prop("max")),
    formatter: memo(
      ({ prop }) => [prop("locale"), prop("formatOptions")],
      ([locale, formatOptions]) => new Intl.NumberFormat(locale, formatOptions),
    ),
    percentFormatter: memo(
      ({ prop }) => [prop("locale"), prop("formatOptions")],
      ([locale, formatOptions]) =>
        new Intl.NumberFormat(locale, formatOptions.style === "percent" ? formatOptions : { style: "percent" }),
    ),
    isHorizontal: ({ prop }) => prop("orientation") === "horizontal",
  },

  states: {
    idle: {},
  },
})
