// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import { machine } from "../src"

let service: VanillaMachine<any> | undefined

beforeEach(() => {
  // Frames run only when advanced, as on a busy page where they come late
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  service?.stop()
  service = undefined
  vi.useRealTimers()
  document.body.innerHTML = ""
})

function render() {
  const root = document.createElement("div")
  root.id = "slider:s"
  const thumb = root.appendChild(document.createElement("div"))
  thumb.id = "slider:s:thumb:0"
  thumb.tabIndex = 0
  const next = document.createElement("input")
  document.body.append(root, next)
  service = new VanillaMachine(machine, { id: "s", defaultValue: [50] })
  service.start()
  return { thumb, next }
}

async function send(event: Record<string, unknown>) {
  service!.send(event as any)
  await Promise.resolve()
}

describe("slider / thumb focus", () => {
  test("a thumb press focuses the thumb when focus stays put", async () => {
    const { thumb, next } = render()
    next.focus()
    // The thumb prevents default on pointerdown, so focus stays where it was
    await send({ type: "THUMB_POINTER_DOWN", index: 0 })

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(thumb)
  })

  test("keeps focus the user moved to another field before the frame", async () => {
    const { thumb, next } = render()
    thumb.focus()
    await send({ type: "FOCUS", index: 0 })
    next.focus()

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(next)
  })

  test("stopping the slider cancels a pending focus", async () => {
    const { next } = render()
    next.focus()
    await send({ type: "THUMB_POINTER_DOWN", index: 0 })
    service!.stop()

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(next)
  })
})
