// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import { connect } from "../src/date-input.connect"
import { machine } from "../src/date-input.machine"

let service: VanillaMachine<any> | undefined

beforeEach(() => {
  // Frames run only when advanced, as when they come late
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  service?.stop()
  service = undefined
  vi.useRealTimers()
  document.body.innerHTML = ""
})

function render(options: { shadow?: boolean } = {}) {
  const host = document.createElement("div")
  document.body.append(host)
  const root = options.shadow ? host.attachShadow({ mode: "open" }) : host
  const getRootNode = options.shadow ? () => root as ShadowRoot : undefined

  service = new VanillaMachine(machine, { id: "d", locale: "en-US", getRootNode })
  const api = connect(service.service, normalizeProps)
  const control = document.createElement("div")
  spreadProps(control, api.getControlProps())
  const segmentEls = api.getSegments().map((segment) => {
    const el = document.createElement("span")
    spreadProps(el, api.getSegmentProps({ segment }))
    return el
  })
  control.append(...segmentEls)
  root.append(control)
  service.start()

  const editable = segmentEls.filter((el) => el.hasAttribute("tabindex"))
  return { control, segmentEls, month: editable[0], day: editable[1] }
}

async function typeKey(el: HTMLElement, key: string) {
  el.dispatchEvent(
    new InputEvent("beforeinput", { data: key, inputType: "insertText", bubbles: true, cancelable: true }),
  )
  await Promise.resolve()
}

async function focusSegment(el: HTMLElement) {
  el.focus()
  await Promise.resolve()
}

describe("date-input / segment focus", () => {
  test("filling a segment moves focus to the next one without waiting for a frame", async () => {
    const { month, day } = render()
    await focusSegment(month)
    await typeKey(month, "0")
    await typeKey(month, "3")

    expect(document.activeElement).toBe(day)
  })

  test("in a shadow root, filling a segment moves focus to the next one without waiting for a frame", async () => {
    const { month, day } = render({ shadow: true })
    await focusSegment(month)
    await typeKey(month, "0")
    await typeKey(month, "3")

    expect((month.getRootNode() as ShadowRoot).activeElement).toBe(day)
  })

  test("waits a frame to focus the next segment when it has not rendered yet", async () => {
    const { control, segmentEls, month, day } = render()
    await focusSegment(month)
    const laterEls = segmentEls.slice(1)
    laterEls.forEach((el) => el.remove())
    await typeKey(month, "0")
    await typeKey(month, "3")
    expect(document.activeElement).toBe(month)

    control.append(...laterEls)
    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(day)
  })
})
