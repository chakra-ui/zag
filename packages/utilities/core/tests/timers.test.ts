import { describe, expect, test, vi } from "vitest"
import { setRafTimeout } from "../src/timers"

describe("setRafTimeout", () => {
  test("uses the frames and clock of the given window", () => {
    let now = 50_000
    let frame: FrameRequestCallback | undefined
    const win = {
      performance: { now: () => now } as Performance,
      requestAnimationFrame: (fn: FrameRequestCallback) => {
        frame = fn
        return 1
      },
      cancelAnimationFrame: vi.fn(),
    }
    const fn = vi.fn()
    setRafTimeout(fn, 100, win)
    now += 99
    frame?.(now)
    expect(fn).not.toHaveBeenCalled()
    now += 1
    frame?.(now)
    expect(fn).toHaveBeenCalledOnce()
  })
})
