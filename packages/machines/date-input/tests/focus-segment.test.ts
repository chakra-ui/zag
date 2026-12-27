// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { beforeEach, expect, test, vi } from "vitest"
import * as dateInput from "../src"

beforeEach(() => {
  // Frames run only when advanced, as when they come late
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  return () => vi.useRealTimers()
})

// en-US dates render month, literal, day, literal, year
const SEGMENT_COUNT = 5

function setup(options: { shadow?: boolean } = {}) {
  const host = document.createElement("div")
  const container = options.shadow ? host.attachShadow({ mode: "open" }) : host
  return mountMachine({
    machine: dateInput.machine,
    connect: dateInput.connect,
    props: { id: "d", locale: "en-US", getRootNode: options.shadow ? () => container as ShadowRoot : undefined },
    render(bind) {
      const control = document.createElement("div")
      bind(control, (api) => api.getControlProps())
      const segmentEls = Array.from({ length: SEGMENT_COUNT }, (_, index) => {
        const el = document.createElement("span")
        bind(el, (api) => api.getSegmentProps({ segment: api.getSegments()[index] }))
        return el
      })
      control.append(...segmentEls)
      container.append(control)
      return { root: host, control, segmentEls, month: segmentEls[0], day: segmentEls[2] }
    },
  })
}

function typeKey(el: HTMLElement, key: string) {
  el.dispatchEvent(
    new InputEvent("beforeinput", { data: key, inputType: "insertText", bubbles: true, cancelable: true }),
  )
}

test("filling a segment moves focus to the next one without waiting for a frame", async () => {
  const { month, day, act } = setup()
  await act(() => month.focus())
  await act(() => typeKey(month, "0"))
  await act(() => typeKey(month, "3"))

  expect(document.activeElement).toBe(day)
})

test("in a shadow root, filling a segment moves focus to the next one without waiting for a frame", async () => {
  const { month, day, act } = setup({ shadow: true })
  await act(() => month.focus())
  await act(() => typeKey(month, "0"))
  await act(() => typeKey(month, "3"))

  expect((month.getRootNode() as ShadowRoot).activeElement).toBe(day)
})

test("waits a frame to focus the next segment when it has not rendered yet", async () => {
  const { control, segmentEls, month, day, act } = setup()
  await act(() => month.focus())
  const laterEls = segmentEls.slice(1)
  laterEls.forEach((el) => el.remove())
  await act(() => typeKey(month, "0"))
  await act(() => typeKey(month, "3"))
  expect(document.activeElement).toBe(month)

  control.append(...laterEls)
  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(day)
})
