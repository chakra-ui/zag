// @vitest-environment jsdom

import { afterEach, describe, expect, test } from "vitest"
import { getScrollParent } from "../src/scroll/overflow"

const created: HTMLElement[] = []

function div(style = "") {
  const el = document.createElement("div")
  el.setAttribute("style", style)
  return el
}

function mount(el: HTMLElement) {
  document.body.appendChild(el)
  created.push(el)
  return el
}

/** jsdom has no layout, so give `el` more content than fits on `axis` */
function overflow(el: HTMLElement, axis: "x" | "y") {
  const [scroll, client] = axis === "y" ? ["scrollHeight", "clientHeight"] : ["scrollWidth", "clientWidth"]
  Object.defineProperty(el, scroll, { configurable: true, value: 200 })
  Object.defineProperty(el, client, { configurable: true, value: 100 })
  return el
}

afterEach(() => {
  created.forEach((el) => el.remove())
  created.length = 0
})

describe("getScrollParent", () => {
  test("returns null when the page scrolls", () => {
    const sentinel = div()
    mount(div()).appendChild(sentinel)
    expect(getScrollParent(sentinel)).toBeNull()
  })

  test("finds the nearest ancestor that overflows and scrolls", () => {
    const scroller = mount(overflow(div("overflow-y: auto"), "y"))
    const inner = div()
    const sentinel = div()
    scroller.appendChild(inner)
    inner.appendChild(sentinel)
    expect(getScrollParent(sentinel)).toBe(scroller)
  })

  test("accepts overflow scroll and overlay", () => {
    const scroll = mount(overflow(div("overflow: scroll"), "y"))
    const scrollChild = div()
    scroll.appendChild(scrollChild)
    expect(getScrollParent(scrollChild)).toBe(scroll)

    const overlay = mount(overflow(div("overflow: overlay"), "y"))
    const overlayChild = div()
    overlay.appendChild(overlayChild)
    expect(getScrollParent(overlayChild)).toBe(overlay)
  })

  test("skips an ancestor whose content still fits", () => {
    const scroller = mount(div("overflow-y: auto"))
    const sentinel = div()
    scroller.appendChild(sentinel)
    expect(getScrollParent(sentinel)).toBeNull()
  })

  test("skips overflow hidden, which only code can scroll", () => {
    const scroller = mount(overflow(div("overflow-y: auto"), "y"))
    const clipped = overflow(div("overflow: hidden"), "y")
    const sentinel = div()
    scroller.appendChild(clipped)
    clipped.appendChild(sentinel)
    expect(getScrollParent(sentinel)).toBe(scroller)
  })

  test("returns the innermost scroller when several are nested", () => {
    const outer = mount(overflow(div("overflow-y: auto"), "y"))
    const inner = overflow(div("overflow-y: scroll"), "y")
    const sentinel = div()
    outer.appendChild(inner)
    inner.appendChild(sentinel)
    expect(getScrollParent(sentinel)).toBe(inner)
  })

  test("only matches the given axis", () => {
    const vertical = mount(overflow(div("overflow-y: auto"), "y"))
    const horizontal = overflow(div("overflow-x: auto"), "x")
    const sentinel = div()
    vertical.appendChild(horizontal)
    horizontal.appendChild(sentinel)
    expect(getScrollParent(sentinel, { axis: "y" })).toBe(vertical)
    expect(getScrollParent(sentinel, { axis: "x" })).toBe(horizontal)
  })

  test("returns null at an ancestor that stops the search", () => {
    const scroller = mount(overflow(div("overflow-y: auto"), "y"))
    const boundary = div()
    const sentinel = div()
    scroller.appendChild(boundary)
    boundary.appendChild(sentinel)
    expect(getScrollParent(sentinel, { stop: (el) => el === boundary })).toBeNull()
  })

  test("crosses a shadow boundary to reach a scroller in the light DOM", () => {
    const scroller = mount(overflow(div("overflow-y: auto"), "y"))
    const host = div()
    scroller.appendChild(host)
    const sentinel = div()
    host.attachShadow({ mode: "open" }).appendChild(sentinel)
    expect(getScrollParent(sentinel)).toBe(scroller)
  })
})
