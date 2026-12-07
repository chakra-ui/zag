// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { waitForAnimations } from "../src/toast.dom"

interface FakeAnimation {
  finish: VoidFunction
  animation: Animation
}

function createAnimation(iterations = 1): FakeAnimation {
  let finish!: VoidFunction
  const finished = new Promise<void>((resolve) => {
    finish = resolve
  })
  const animation = { finished, effect: { getTiming: () => ({ iterations }) } } as unknown as Animation
  return { finish, animation }
}

function createElement(animations: () => Animation[]) {
  const el = document.createElement("div")
  el.getAnimations = animations
  return el
}

async function nextFrame() {
  await Promise.resolve()
  await Promise.resolve()
  vi.advanceTimersToNextFrame()
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  vi.useRealTimers()
})

describe("waitForAnimations", () => {
  test("settles on the next frame when nothing is moving", () => {
    const onSettle = vi.fn()
    waitForAnimations(() => [createElement(() => [])], onSettle)

    vi.advanceTimersToNextFrame()

    expect(onSettle).toHaveBeenCalledTimes(1)
  })

  test("waits for running transitions to finish", async () => {
    const onSettle = vi.fn()
    const transition = createAnimation()
    let running = [transition.animation]
    waitForAnimations(() => [createElement(() => running)], onSettle)

    vi.advanceTimersToNextFrame()
    expect(onSettle).not.toHaveBeenCalled()

    transition.finish()
    running = []
    await nextFrame()

    expect(onSettle).toHaveBeenCalledTimes(1)
  })

  test("waits for transitions that start while waiting", async () => {
    const onSettle = vi.fn()
    const first = createAnimation()
    const second = createAnimation()
    let running = [first.animation]
    waitForAnimations(() => [createElement(() => running)], onSettle)

    vi.advanceTimersToNextFrame()
    first.finish()
    running = [second.animation]
    await nextFrame()
    expect(onSettle).not.toHaveBeenCalled()

    second.finish()
    running = []
    await nextFrame()

    expect(onSettle).toHaveBeenCalledTimes(1)
  })

  test("ignores infinite animations", () => {
    const onSettle = vi.fn()
    const spinner = createAnimation(Infinity)
    waitForAnimations(() => [createElement(() => [spinner.animation])], onSettle)

    vi.advanceTimersToNextFrame()

    expect(onSettle).toHaveBeenCalledTimes(1)
  })

  test("does not settle once stopped", async () => {
    const onSettle = vi.fn()
    const transition = createAnimation()
    let running = [transition.animation]
    const stop = waitForAnimations(() => [createElement(() => running)], onSettle)

    vi.advanceTimersToNextFrame()
    stop()
    transition.finish()
    running = []
    await nextFrame()

    expect(onSettle).not.toHaveBeenCalled()
  })
})
