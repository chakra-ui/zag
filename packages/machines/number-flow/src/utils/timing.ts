import type { SpinTimingOptions, TimingOptions } from "../number-flow.types"

/** A damped spring with ~3% overshoot. */
const SPRING_EASING =
  "linear(0, 0.034 3.1%, 0.119 6.2%, 0.231 9.4%, 0.353 12.5%, 0.475 15.6%, 0.589 18.8%, 0.69 21.9%, 0.776 25%, 0.847 28.1%, 0.903 31.2%, 0.946 34.4%, 0.978 37.5%, 1 40.6%, 1.015 43.8%, 1.023 46.9%, 1.027 50%, 1.028 53.1%, 1.027 56.2%, 1.025 59.4%, 1.021 62.5%, 1.018 65.6%, 1.015 68.8%, 1.011 71.9%, 1.009 75%, 1.006 78.1%, 1.004 81.2%, 1.003 84.4%, 1.001 87.5%, 1.001 90.6%, 1)"

const DEFAULT_DURATION = "900ms"
const DEFAULT_DURATION_MS = 900
const TIMEOUT_BUFFER_MS = 200

/* -----------------------------------------------------------------------------
 * Defaults, merged per field
 * -----------------------------------------------------------------------------*/

export function getSpinTiming(timing: SpinTimingOptions | undefined): Required<SpinTimingOptions> {
  return { duration: DEFAULT_DURATION, easing: SPRING_EASING, stagger: "0ms", ...timing }
}

export function getTransformTiming(timing: TimingOptions | undefined): Required<TimingOptions> {
  return { duration: DEFAULT_DURATION, easing: SPRING_EASING, ...timing }
}

/* -----------------------------------------------------------------------------
 * Fallback timeouts
 * -----------------------------------------------------------------------------*/

const DURATION_RE = /^(-?[\d.]+)(ms|s)?$/

function parseDurationMs(value: string | undefined, fallback: number): number {
  if (!value) return fallback
  const match = DURATION_RE.exec(value.trim())
  if (!match) return fallback
  const amount = Number(match[1])
  if (Number.isNaN(amount)) return fallback
  return match[2] === "s" ? amount * 1000 : amount
}

export function getSpinTimeoutMs(timing: SpinTimingOptions | undefined, placeCount: number): number {
  const { duration, stagger } = getSpinTiming(timing)
  return parseDurationMs(duration, DEFAULT_DURATION_MS) + parseDurationMs(stagger, 0) * placeCount + TIMEOUT_BUFFER_MS
}

export function getExitTimeoutMs(timing: TimingOptions | undefined): number {
  const { duration } = getTransformTiming(timing)
  return parseDurationMs(duration, DEFAULT_DURATION_MS) + TIMEOUT_BUFFER_MS
}
