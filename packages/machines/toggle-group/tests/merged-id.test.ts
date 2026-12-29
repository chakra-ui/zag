// @vitest-environment jsdom

import { createScope } from "@zag-js/core"
import { expect, test, vi } from "vitest"
import { getNextEl } from "../src/toggle-group.dom"

test("finds the next item when another component's props replaced the ids", () => {
  // jsdom has no layout, so every element would count as hidden
  vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList)
  const scope = createScope({ id: "x", getRootNode: () => document })
  document.body.innerHTML = `
    <button id="tooltip:1" data-toggle-group-item="x" data-value="a"></button>
    <button id="tooltip:2" data-toggle-group-item="x" data-value="b"></button>
    <button id="tooltip:3" data-toggle-group-item="x" data-value="c"></button>
  `

  expect(getNextEl(scope, "a", false)?.id).toBe("tooltip:2")
})
