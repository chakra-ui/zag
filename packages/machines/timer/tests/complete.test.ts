// @vitest-environment jsdom

import { VanillaMachine } from "@zag-js/vanilla"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { machine } from "../src/timer.machine"

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] })
})

afterEach(() => {
  vi.useRealTimers()
})

async function setup(props: { countdown?: boolean; startMs?: number; targetMs?: number }) {
  const onComplete = vi.fn()
  const onTick = vi.fn()
  const service = new VanillaMachine(machine, { id: "timer", onComplete, onTick, ...props })
  service.start()
  service.send({ type: "START" })
  await Promise.resolve()
  const getValue = () => service.context.get("currentMs")
  const getState = () => service.state.get()
  return { service, onComplete, onTick, getValue, getState }
}

describe("@zag-js/timer completion", () => {
  test("countdown completes on the tick that reaches zero", async () => {
    const { onComplete, onTick, getValue, getState } = await setup({ countdown: true, startMs: 3000 })

    await vi.advanceTimersByTimeAsync(2050)
    expect(getValue()).toBe(1000)
    expect(getState()).toBe("running")
    expect(onComplete).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1000)
    expect(getValue()).toBe(0)
    expect(getState()).toBe("idle")
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(onTick).toHaveBeenCalledTimes(3)
    expect(onTick).toHaveBeenLastCalledWith(expect.objectContaining({ value: 0 }))
  })

  test("stopwatch completes on the tick that reaches targetMs", async () => {
    const { onComplete, getValue, getState } = await setup({ targetMs: 2000 })

    await vi.advanceTimersByTimeAsync(1050)
    expect(getValue()).toBe(1000)
    expect(onComplete).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1000)
    expect(getValue()).toBe(2000)
    expect(getState()).toBe("idle")
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  test("a tick that jumps past the target completes at once", async () => {
    const { service, onComplete, getValue, getState } = await setup({ countdown: true, startMs: 3000 })

    service.send({ type: "TICK", deltaMs: 5000 })
    await Promise.resolve()
    expect(getValue()).toBe(0)
    expect(getState()).toBe("idle")
    expect(onComplete).toHaveBeenCalledTimes(1)
  })
})
