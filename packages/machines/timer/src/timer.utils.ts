import type { Params } from "@zag-js/core"
import type { Time, TimerProps, TimerSchema } from "./timer.types"

type TimerPropGetter = Params<TimerSchema>["prop"]

/** A countdown without `targetMs` ends at zero */
export function getTargetMs(prop: TimerPropGetter) {
  const targetMs = prop("targetMs")
  if (targetMs == null && prop("countdown")) return 0
  return targetMs
}

export function getNextMs(currentMs: number, deltaMs: number, prop: TimerPropGetter) {
  const step = roundToInterval(deltaMs, prop("interval"))
  const targetMs = getTargetMs(prop)
  if (prop("countdown")) {
    const next = currentMs - step
    return targetMs != null ? Math.max(next, targetMs) : next
  }
  const next = currentMs + step
  return targetMs != null ? Math.min(next, targetMs) : next
}

export function hasReached(ms: number, prop: TimerPropGetter) {
  const targetMs = getTargetMs(prop)
  if (targetMs == null) return false
  return prop("countdown") ? ms <= targetMs : ms >= targetMs
}

export function msToTime(ms: number): Time {
  const time = Math.max(0, ms)
  const milliseconds = time % 1000
  const seconds = Math.floor(time / 1000) % 60
  const minutes = Math.floor(time / (1000 * 60)) % 60
  const hours = Math.floor(time / (1000 * 60 * 60)) % 24
  const days = Math.floor(time / (1000 * 60 * 60 * 24))
  return {
    days,
    hours,
    minutes,
    seconds,
    milliseconds,
  }
}

export function toPercent(value: number, minValue: number, maxValue: number) {
  const range = maxValue - minValue
  if (range === 0) return 0
  return (value - minValue) / range
}

function padStart(num: number, size = 2) {
  return num.toString().padStart(size, "0")
}

function roundToInterval(value: number, interval: number) {
  return Math.floor(value / interval) * interval
}

export function formatTime(time: Time): Time<string> {
  const { days, hours, minutes, seconds } = time
  return {
    days: padStart(days),
    hours: padStart(hours),
    minutes: padStart(minutes),
    seconds: padStart(seconds),
    milliseconds: padStart(time.milliseconds, 3),
  }
}

export function validateProps(props: Partial<TimerProps>) {
  const { startMs, targetMs, countdown, interval } = props

  // Validate interval
  if (interval != null && (typeof interval !== "number" || interval <= 0)) {
    throw new Error(`[timer] Invalid interval: ${interval}. Must be a positive number.`)
  }

  // Validate startMs
  if (startMs != null && (typeof startMs !== "number" || startMs < 0)) {
    throw new Error(`[timer] Invalid startMs: ${startMs}. Must be a non-negative number.`)
  }

  // Validate targetMs
  if (targetMs != null && (typeof targetMs !== "number" || targetMs < 0)) {
    throw new Error(`[timer] Invalid targetMs: ${targetMs}. Must be a non-negative number.`)
  }

  // Validate countdown timer configuration
  if (countdown && startMs != null && targetMs != null) {
    if (startMs <= targetMs) {
      throw new Error(
        `[timer] Invalid countdown configuration: startMs (${startMs}) must be greater than targetMs (${targetMs}).`,
      )
    }
  }

  // Validate stopwatch timer configuration
  if (!countdown && startMs != null && targetMs != null) {
    if (startMs >= targetMs) {
      throw new Error(
        `[timer] Invalid stopwatch configuration: startMs (${startMs}) must be less than targetMs (${targetMs}).`,
      )
    }
  }

  // Validate that countdown timers have a targetMs or it defaults to 0
  if (countdown && targetMs == null && startMs != null && startMs <= 0) {
    throw new Error(
      `[timer] Invalid countdown configuration: startMs (${startMs}) must be greater than 0 when no targetMs is provided.`,
    )
  }
}
