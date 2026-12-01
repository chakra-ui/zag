// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test } from "vitest"
import { preventTouchScroll } from "../../src/scroll-lock/touch-scroll"

function touch(target: Element, type: "touchstart" | "touchmove", x: number, y: number) {
  const event = new Event(type, {
    bubbles: true,
    cancelable: true,
    composed: true,
  })
  Object.defineProperty(event, "touches", {
    value: [{ identifier: 1, clientX: x, clientY: y }],
  })
  target.dispatchEvent(event)
  return event
}

// Swipe from (0, 100) by (dx, dy) and report whether the move was cancelled
function swipe(target: Element, dx: number, dy: number) {
  touch(target, "touchstart", 0, 100)
  return touch(target, "touchmove", dx, 100 + dy).defaultPrevented
}

function makeScroller(scrollTop: number) {
  const el = document.createElement("div")
  el.style.overflowY = "auto"
  Object.defineProperty(el, "scrollHeight", { value: 500 })
  Object.defineProperty(el, "clientHeight", { value: 100 })
  el.scrollTop = scrollTop
  const child = document.createElement("p")
  el.append(child)
  document.body.append(el)
  return { el, child }
}

describe("preventTouchScroll", () => {
  let cleanup: VoidFunction

  beforeEach(() => {
    cleanup = preventTouchScroll(document)
  })

  afterEach(() => {
    cleanup()
    document.body.innerHTML = ""
  })

  test("cancels a swipe on content that can't scroll", () => {
    const el = document.createElement("div")
    document.body.append(el)
    expect(swipe(el, 0, -30)).toBe(true)
  })

  test("lets a nested scroller scroll while it has room", () => {
    const { child } = makeScroller(200)
    expect(swipe(child, 0, -30)).toBe(false)
    expect(swipe(child, 0, 30)).toBe(false)
  })

  test("cancels the swipe that would chain past a scroller's edge", () => {
    const top = makeScroller(0)
    // finger down at the top would pull the page
    expect(swipe(top.child, 0, 30)).toBe(true)
    expect(swipe(top.child, 0, -30)).toBe(false)

    const bottom = makeScroller(400)
    expect(swipe(bottom.child, 0, -30)).toBe(true)
    expect(swipe(bottom.child, 0, 30)).toBe(false)
  })

  test("leaves range inputs to drag", () => {
    const input = document.createElement("input")
    input.type = "range"
    document.body.append(input)
    expect(swipe(input, 30, 0)).toBe(false)
  })

  test("ignores tap jitter so the click still fires", () => {
    const el = document.createElement("div")
    document.body.append(el)
    touch(el, "touchstart", 0, 100)
    expect(touch(el, "touchmove", 0.001, 100).defaultPrevented).toBe(false)
  })

  test("removes its listeners on cleanup", () => {
    cleanup()
    const el = document.createElement("div")
    document.body.append(el)
    expect(swipe(el, 0, -30)).toBe(false)
    cleanup = () => {}
  })

  test("keeps the axis the gesture started on", () => {
    const { child } = makeScroller(200)
    touch(child, "touchstart", 0, 100)
    // starts vertical, the list scrolls
    expect(touch(child, "touchmove", 0, 80).defaultPrevented).toBe(false)
    // drifts sideways: still a vertical gesture, so the list keeps it
    expect(touch(child, "touchmove", 30, 75).defaultPrevented).toBe(false)
  })

  test("leaves text-selection drags alone", () => {
    const p = document.createElement("p")
    p.textContent = "Some selectable text"
    document.body.append(p)
    const range = document.createRange()
    range.selectNodeContents(p)
    document.getSelection()!.addRange(range)
    expect(swipe(p, 0, -30)).toBe(false)
    document.getSelection()!.removeAllRanges()
  })

  test("contains overscroll on scrollers under the finger until the next touch", () => {
    const { el, child } = makeScroller(200)
    touch(child, "touchstart", 0, 100)
    expect(el.style.overscrollBehavior).toBe("contain")

    const other = document.createElement("div")
    document.body.append(other)
    touch(other, "touchstart", 0, 100)
    expect(el.style.overscrollBehavior).toBe("")
  })
})
