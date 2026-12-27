// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { beforeEach, expect, test, vi } from "vitest"
import * as slider from "../src"

beforeEach(() => {
  // Frames run only when advanced, as on a busy page where they come late
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  return () => vi.useRealTimers()
})

function setup() {
  return mountMachine({
    machine: slider.machine,
    connect: slider.connect,
    props: { id: "s", defaultValue: [50] },
    render(bind) {
      const root = document.createElement("div")
      const sliderEl = root.appendChild(document.createElement("div"))
      bind(sliderEl, (api) => api.getRootProps())
      const thumb = sliderEl.appendChild(document.createElement("div"))
      bind(thumb, (api) => api.getThumbProps({ index: 0 }))
      const next = root.appendChild(document.createElement("input"))
      return { root, thumb, next }
    },
  })
}

test("a press focuses the thumb when focus stays put", async () => {
  const { send, thumb, next } = setup()
  next.focus()
  await send({ type: "THUMB_POINTER_DOWN", index: 0 })

  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(thumb)
})

test("a press keeps focus the user moved to another field before the frame", async () => {
  const { send, thumb, next } = setup()
  thumb.focus()
  await send({ type: "THUMB_POINTER_DOWN", index: 0 })
  next.focus()

  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(next)
})
