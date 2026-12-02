// @vitest-environment jsdom

import { afterEach, expect, test } from "vitest"
import { findControlledElements, isControlledByExpandedController, isControlledElement } from "../src/controller"

afterEach(() => {
  document.body.innerHTML = ""
})

function setupShadow(html: string) {
  document.body.innerHTML = `<div id="host"></div>`
  const shadow = document.getElementById("host")!.attachShadow({ mode: "open" })
  shadow.innerHTML = html
  return shadow
}

test("finds a controlled element in the controller's shadow root", () => {
  const shadow = setupShadow(
    `<div id="panel"><button aria-controls="menu" aria-expanded="true"></button></div><div id="menu" role="menu"><span id="item"></span></div>`,
  )
  const found: HTMLElement[] = []
  findControlledElements(shadow.getElementById("panel")!, (el) => found.push(el))

  expect(found).toEqual([shadow.getElementById("menu")])
  expect(isControlledElement(shadow.getElementById("panel")!, shadow.getElementById("item")!)).toBe(true)
  expect(isControlledByExpandedController(shadow.getElementById("menu")!)).toBe(true)
})

test("falls back to the document for a controller pointing out of its shadow root", () => {
  const shadow = setupShadow(`<div id="panel"><button aria-controls="menu" aria-expanded="true"></button></div>`)
  const menu = Object.assign(document.createElement("div"), { id: "menu" })
  menu.setAttribute("role", "menu")
  document.body.append(menu)

  const found: HTMLElement[] = []
  findControlledElements(shadow.getElementById("panel")!, (el) => found.push(el))
  expect(found).toEqual([menu])
})

test("prefers the controller's own tree when the id is in both", () => {
  const shadow = setupShadow(
    `<div id="panel"><button aria-controls="menu" aria-expanded="true"></button></div><div id="menu" role="menu"></div>`,
  )
  const outer = Object.assign(document.createElement("div"), { id: "menu" })
  outer.setAttribute("role", "menu")
  document.body.append(outer)

  const found: HTMLElement[] = []
  findControlledElements(shadow.getElementById("panel")!, (el) => found.push(el))
  expect(found).toHaveLength(1)
  expect(found[0]).toBe(shadow.getElementById("menu"))
})
