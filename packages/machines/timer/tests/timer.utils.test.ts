import { describe, expect, test } from "vitest"
import type { TimerProps } from "../src/timer.types"
import { getNextMs, hasReached } from "../src/timer.utils"

function props(values: Partial<TimerProps>) {
  const all: Partial<TimerProps> = { interval: 1000, startMs: 0, ...values }
  return ((key: keyof TimerProps) => all[key]) as any
}

describe("timer / utils", () => {
  test("a countdown steps down by whole intervals", () => {
    expect(getNextMs(5000, 1016, props({ countdown: true }))).toBe(4000)
  })

  test("a countdown stops at zero without a target", () => {
    const prop = props({ countdown: true })
    expect(getNextMs(500, 1000, prop)).toBe(0)
    expect(hasReached(0, prop)).toBe(true)
  })

  test("the step that lands on the target reaches it", () => {
    const prop = props({ targetMs: 10_000 })
    const next = getNextMs(9000, 1000, prop)
    expect(next).toBe(10_000)
    expect(hasReached(next, prop)).toBe(true)
  })

  test("a stopwatch without a target never ends", () => {
    expect(hasReached(1_000_000, props({}))).toBe(false)
  })
})
