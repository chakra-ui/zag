// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { AnimationFrame, nextTick, raf } from "../src/raf"

/** A window whose frames only run when told to */
function createWindow() {
  const frames = new Map<number, FrameRequestCallback>()
  let id = 0
  return {
    requestAnimationFrame: vi.fn((fn: FrameRequestCallback) => {
      frames.set(++id, fn)
      return id
    }),
    cancelAnimationFrame: vi.fn((id: number) => void frames.delete(id)),
    runFrame() {
      const pending = Array.from(frames.values())
      frames.clear()
      pending.forEach((fn) => fn(0))
    },
  }
}

describe("frames", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test("raf uses the page's frames by default", () => {
    const fn = vi.fn()
    raf(fn)
    vi.advanceTimersToNextFrame()
    expect(fn).toHaveBeenCalledOnce()
  })

  test("raf uses the given window's frames", () => {
    const win = createWindow()
    const fn = vi.fn()
    raf(fn, win)
    vi.advanceTimersToNextFrame()
    expect(fn).not.toHaveBeenCalled()
    win.runFrame()
    expect(fn).toHaveBeenCalledOnce()
  })

  test("nextTick waits two of the given window's frames", () => {
    const win = createWindow()
    const fn = vi.fn()
    nextTick(fn, win)
    win.runFrame()
    expect(fn).not.toHaveBeenCalled()
    win.runFrame()
    expect(fn).toHaveBeenCalledOnce()
  })

  test("a new request cancels the last one in the window it came from", () => {
    const first = createWindow()
    const second = createWindow()
    const fn = vi.fn()
    const frame = AnimationFrame.create()
    frame.request(fn, first)
    frame.request(fn, second)
    expect(first.cancelAnimationFrame).toHaveBeenCalledOnce()
    expect(second.cancelAnimationFrame).not.toHaveBeenCalled()
    first.runFrame()
    second.runFrame()
    expect(fn).toHaveBeenCalledOnce()
  })
})
