// @vitest-environment jsdom

import { createScope } from "@zag-js/core"
import { afterEach, describe, expect, test } from "vitest"
import { parts } from "../src/menubar.anatomy"
import { getTriggerEls, isTriggerEl } from "../src/menubar.dom"

function render() {
  const [name, value] = [parts.root.attr, "bar"]
  document.body.innerHTML = `
    <div ${name}="${value}">
      <button id="file" role="menuitem">File</button>
      <div role="menu">
        <div id="new" role="menuitem">New</div>
        <div id="open" role="menuitem">Open</div>
      </div>
      <button id="edit" role="menuitem">Edit</button>
    </div>
  `
  return createScope({ id: value })
}

afterEach(() => {
  document.body.innerHTML = ""
})

describe("@zag-js/menubar with menus rendered inside the root", () => {
  test("only the top-level triggers count as triggers", () => {
    const scope = render()
    expect(getTriggerEls(scope).map((el) => el.id)).toEqual(["file", "edit"])
  })

  test("an item inside a menu is not a trigger", () => {
    render()
    expect(isTriggerEl(document.getElementById("file"))).toBe(true)
    expect(isTriggerEl(document.getElementById("new"))).toBe(false)
  })
})
