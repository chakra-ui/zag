// @vitest-environment jsdom

import { createScope } from "@zag-js/core"
import { afterEach, describe, expect, test } from "vitest"
import { parts } from "../src/menubar.anatomy"
import { getTriggerEls, isTriggerEl } from "../src/menubar.dom"

const menubar = `
  <div ${parts.root.attr}="bar" role="menubar">
    <button id="file" role="menuitem">File</button>
    <div role="menu">
      <div id="new" role="menuitem">New</div>
      <div id="open" role="menuitem">Open</div>
    </div>
    <button id="edit" role="menuitem">Edit</button>
  </div>
`

afterEach(() => {
  document.body.innerHTML = ""
})

describe("@zag-js/menubar with menus rendered inside the root", () => {
  test("only the top-level triggers count as triggers", () => {
    document.body.innerHTML = menubar
    const scope = createScope({ id: "bar" })
    expect(getTriggerEls(scope).map((el) => el.id)).toEqual(["file", "edit"])
  })

  test("an item inside a menu is not a trigger", () => {
    document.body.innerHTML = menubar
    expect(isTriggerEl(document.getElementById("file"))).toBe(true)
    expect(isTriggerEl(document.getElementById("new"))).toBe(false)
  })

  test("a menubar inside a menu still finds its triggers", () => {
    document.body.innerHTML = `<div role="menu">${menubar}</div>`
    const scope = createScope({ id: "bar" })
    expect(getTriggerEls(scope).map((el) => el.id)).toEqual(["file", "edit"])
    expect(isTriggerEl(document.getElementById("file"))).toBe(true)
  })
})
