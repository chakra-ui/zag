// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { trackSafeArea } from "../../src/safe-area"

// trigger: x 100–150, y 100–120. content: x 80–280, y 200–300
const TRIGGER = { x: 100, y: 100, width: 50, height: 20 }
const CONTENT = { x: 80, y: 200, width: 200, height: 100 }

const IN_TRIGGER = [125, 110] as const
const IN_CONTENT = [150, 250] as const
const IN_CORRIDOR = [125, 160] as const
const OUTSIDE = [600, 600] as const

function mockRect(el: Element, r: typeof TRIGGER) {
  el.getBoundingClientRect = () =>
    ({ ...r, top: r.y, left: r.x, right: r.x + r.width, bottom: r.y + r.height, toJSON() {} }) as DOMRect
}

function move([x, y]: readonly [number, number], pointerType = "mouse") {
  const event = new MouseEvent("pointermove", { clientX: x, clientY: y })
  Object.defineProperty(event, "pointerType", { value: pointerType })
  window.dispatchEvent(event)
  vi.advanceTimersToNextFrame()
}

let trigger: HTMLElement
let content: HTMLElement
let onEnter: ReturnType<typeof vi.fn<() => void>>
let onLeave: ReturnType<typeof vi.fn<() => void>>
let stop: VoidFunction

function track(options: { openedByPointer?: boolean; travelTimeout?: number } = {}) {
  stop = trackSafeArea({
    getTriggerEl: () => trigger,
    getContentEl: () => content,
    openedByPointer: () => !!options.openedByPointer,
    travelTimeout: options.travelTimeout,
    onEnter,
    onLeave,
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  trigger = document.createElement("button")
  content = document.createElement("div")
  document.body.append(trigger, content)
  mockRect(trigger, TRIGGER)
  mockRect(content, CONTENT)
  onEnter = vi.fn()
  onLeave = vi.fn()
})

afterEach(() => {
  stop?.()
  document.body.innerHTML = ""
  vi.useRealTimers()
})

describe("trackSafeArea", () => {
  test("crossing the corridor from trigger to content keeps the overlay", () => {
    track({ openedByPointer: true })
    move(IN_TRIGGER)
    move(IN_CORRIDOR)
    move(IN_CONTENT)
    expect(onLeave).not.toHaveBeenCalled()
  })

  test("leaving outside the corridor departs once", () => {
    track({ openedByPointer: true })
    move(IN_TRIGGER)
    move(OUTSIDE)
    move([700, 700])
    expect(onLeave).toHaveBeenCalledTimes(1)
  })

  test("coming back after departing re-enters", () => {
    track({ openedByPointer: true })
    move(IN_TRIGGER)
    move(OUTSIDE)
    move(IN_CONTENT)
    expect(onLeave).toHaveBeenCalledTimes(1)
    expect(onEnter).toHaveBeenCalledTimes(1)
  })

  test("coming back into the corridor after departing re-enters", () => {
    track({ openedByPointer: true })
    move(IN_TRIGGER)
    move(OUTSIDE)
    move(IN_CORRIDOR)
    expect(onEnter).toHaveBeenCalledTimes(1)
  })

  test("not opened by the pointer: moving around the page does nothing until it engages", () => {
    track()
    move(OUTSIDE)
    move(IN_CORRIDOR)
    expect(onLeave).not.toHaveBeenCalled()

    move(IN_CONTENT)
    move(OUTSIDE)
    expect(onLeave).toHaveBeenCalledTimes(1)
  })

  test("lingering in the corridor past travelTimeout departs", () => {
    track({ openedByPointer: true, travelTimeout: 300 })
    move(IN_TRIGGER)
    move(IN_CORRIDOR)
    vi.advanceTimersByTime(299)
    expect(onLeave).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(onLeave).toHaveBeenCalledTimes(1)
  })

  test("reaching the content before travelTimeout cancels it", () => {
    track({ openedByPointer: true, travelTimeout: 300 })
    move(IN_TRIGGER)
    move(IN_CORRIDOR)
    move(IN_CONTENT)
    vi.advanceTimersByTime(1000)
    expect(onLeave).not.toHaveBeenCalled()
  })

  test("the pointer leaving the page departs, but not before it engaged", () => {
    track()
    document.documentElement.dispatchEvent(new Event("pointerleave"))
    expect(onLeave).not.toHaveBeenCalled()

    move(IN_TRIGGER)
    document.documentElement.dispatchEvent(new Event("pointerleave"))
    expect(onLeave).toHaveBeenCalledTimes(1)
  })

  test("touch moves are ignored", () => {
    track({ openedByPointer: true })
    move(OUTSIDE, "touch")
    expect(onLeave).not.toHaveBeenCalled()
  })

  test("an unmeasured content element departs", () => {
    track({ openedByPointer: true })
    content.remove()
    move(IN_TRIGGER)
    expect(onLeave).toHaveBeenCalledTimes(1)
  })

  test("cleanup stops tracking and cancels the travel timer", () => {
    track({ openedByPointer: true, travelTimeout: 300 })
    move(IN_TRIGGER)
    move(IN_CORRIDOR)
    stop()
    vi.advanceTimersByTime(1000)
    move(OUTSIDE)
    expect(onLeave).not.toHaveBeenCalled()
  })
})
