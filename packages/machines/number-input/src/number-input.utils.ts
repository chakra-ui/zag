import { NumberParser } from "@internationalized/number"
import type { Params } from "@zag-js/core"
import type { NumberInputSchema } from "./number-input.types"

export const createFormatter = (locale: string, options: Intl.NumberFormatOptions = {}) => {
  return new Intl.NumberFormat(locale, options)
}

export const createParser = (locale: string, options: Intl.NumberFormatOptions = {}) => {
  return new NumberParser(locale, options)
}

// Without `formatOptions`, the value is written like a JS number in every locale
const PLAIN_NUMBER = /^-?\d*\.?\d*(e[+-]?\d+)?$/i

type Ctx = Pick<Params<NumberInputSchema>, "prop" | "computed">

export const parseValue = (value: string, params: Ctx) => {
  const { prop, computed } = params
  const isPlain = !prop("formatOptions")
  if (isPlain && PLAIN_NUMBER.test(value)) return parseFloat(value)
  if (value === "") return Number.NaN
  const parsed = computed("parser").parse(value)
  return isPlain && Number.isNaN(parsed) ? parseFloat(value) : parsed
}

export const isPartialNumber = (value: string, params: Ctx) => {
  const { prop, computed } = params
  if (!prop("formatOptions") && PLAIN_NUMBER.test(value)) return true
  return computed("parser").isValidPartialNumber(value)
}

export const formatValue = (value: number, params: Ctx): string => {
  const { prop, computed } = params
  if (Number.isNaN(value)) return ""
  if (!prop("formatOptions")) return value.toString()
  return computed("formatter").format(value)
}

export const getDefaultStep = (step: number | undefined, formatOptions: Intl.NumberFormatOptions | undefined) => {
  let defaultStep = step !== undefined && !Number.isNaN(step) ? step : 1
  if (formatOptions?.style === "percent" && (step === undefined || Number.isNaN(step))) {
    defaultStep = 0.01
  }
  return defaultStep
}
