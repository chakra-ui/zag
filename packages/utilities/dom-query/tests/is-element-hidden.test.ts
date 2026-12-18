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
