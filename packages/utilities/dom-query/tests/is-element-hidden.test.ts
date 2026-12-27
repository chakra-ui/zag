// @vitest-environment jsdom

import { afterEach, describe, expect, test } from "vitest"
import { isElementHidden } from "../src/node"

afterEach(() => {
  document.body.innerHTML = ""
})

function render(html: string) {
  document.body.innerHTML = html
  return document.getElementById("item")!
}

describe("isElementHidden", () => {
  test("a rendered element isn't hidden", () => {
    expect(isElementHidden(render(`<div><span id="item"></span></div>`))).toBe(false)
  })

  test("is hidden inside an inert region", () => {
    expect(isElementHidden(render(`<div inert><span id="item"></span></div>`))).toBe(true)
  })

  test("without checkVisibility, reads the hidden attribute on it or an ancestor", () => {
    expect(isElementHidden(render(`<span id="item" hidden></span>`))).toBe(true)
    expect(isElementHidden(render(`<div hidden><span id="item"></span></div>`))).toBe(true)
  })

  test("with checkVisibility, asks the browser, visibility included", () => {
    const el = render(`<span id="item"></span>`)
    let options: unknown
    el.checkVisibility = (opts) => {
      options = opts
      return false
    }

    expect(isElementHidden(el)).toBe(true)
    expect(options).toEqual({ visibilityProperty: true })
  })
})

describe("isElementHidden / display: contents", () => {
  test("asks the parent, since the element has no box", () => {
    document.body.innerHTML = `<div id="parent"><span id="item" style="display: contents"></span></div>`
    const parent = document.getElementById("parent")!
    const el = document.getElementById("item")!
    el.checkVisibility = () => false
    parent.checkVisibility = () => true

    expect(isElementHidden(el)).toBe(false)
  })

  test("is hidden when the parent is", () => {
    document.body.innerHTML = `<div id="parent"><span id="item" style="display: contents"></span></div>`
    const parent = document.getElementById("parent")!
    const el = document.getElementById("item")!
    el.checkVisibility = () => false
    parent.checkVisibility = () => false

    expect(isElementHidden(el)).toBe(true)
  })
})
