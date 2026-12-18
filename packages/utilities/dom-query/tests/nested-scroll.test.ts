// @vitest-environment jsdom

import { expect, onTestFinished, test } from "vitest"
import { canScrollWithFinger } from "../src/scroll/nested-scroll"

function horizontalScroller(style: Partial<CSSStyleDeclaration>, range: number) {
  const el = document.createElement("div")
  Object.assign(el.style, { overflowX: "auto", ...style })
  Object.defineProperties(el, { clientWidth: { value: 200 }, scrollWidth: { value: 200 + range } })
  document.body.append(el)
  onTestFinished(() => el.remove())
  return el
}

function expectBothWaysMidScroll(el: HTMLElement) {
  el.scrollLeft = -400
  expect(canScrollWithFinger(el, el, "left")).toBe(true)
  expect(canScrollWithFinger(el, el, "right")).toBe(true)

  el.scrollLeft = -799
  expect(canScrollWithFinger(el, el, "right")).toBe(false)
  expect(canScrollWithFinger(el, el, "left")).toBe(true)
}

test("allows both directions mid-scroll in RTL, where offsets are negative", () => {
  expectBothWaysMidScroll(horizontalScroller({ direction: "rtl" }, 800))
})

test("allows both directions mid-scroll in a reversed row, where offsets are negative", () => {
  expectBothWaysMidScroll(horizontalScroller({ display: "flex", flexDirection: "row-reverse" }, 800))
})

test("RTL and row-reverse together use positive offsets", () => {
  const el = horizontalScroller({ direction: "rtl", display: "flex", flexDirection: "row-reverse" }, 800)
  el.scrollLeft = 400
  expect(canScrollWithFinger(el, el, "left")).toBe(true)
  expect(canScrollWithFinger(el, el, "right")).toBe(true)

  el.scrollLeft = 799
  expect(canScrollWithFinger(el, el, "left")).toBe(false)
  expect(canScrollWithFinger(el, el, "right")).toBe(true)
})

test("the two edges remain distinct with one pixel of overflow", () => {
  const el = horizontalScroller({ direction: "rtl" }, 1)
  expect(canScrollWithFinger(el, el, "right")).toBe(true)
  expect(canScrollWithFinger(el, el, "left")).toBe(false)

  el.scrollLeft = -1
  expect(canScrollWithFinger(el, el, "right")).toBe(false)
  expect(canScrollWithFinger(el, el, "left")).toBe(true)
})

test("treats a far edge that stops short of the rounded range as the edge", () => {
  // At 125% zoom the browser reports an 800px range but stops at about 798.4
  const el = horizontalScroller({ direction: "rtl", display: "flex", flexDirection: "row-reverse" }, 800)
  el.scrollLeft = 798.4
  expect(canScrollWithFinger(el, el, "left")).toBe(false)

  el.scrollLeft = 798
  expect(canScrollWithFinger(el, el, "left")).toBe(true)
})

test("follows a reversed column, where vertical offsets are negative", () => {
  const el = document.createElement("div")
  Object.assign(el.style, { overflowY: "auto", display: "flex", flexDirection: "column-reverse" })
  Object.defineProperties(el, { clientHeight: { value: 200 }, scrollHeight: { value: 1000 } })
  document.body.append(el)
  onTestFinished(() => el.remove())

  // At its origin, the bottom: a finger moving down scrolls toward the top
  el.scrollTop = 0
  expect(canScrollWithFinger(el, el, "down")).toBe(true)
  expect(canScrollWithFinger(el, el, "up")).toBe(false)

  el.scrollTop = -800
  expect(canScrollWithFinger(el, el, "down")).toBe(false)
  expect(canScrollWithFinger(el, el, "up")).toBe(true)
})
