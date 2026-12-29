// @vitest-environment jsdom

import { createScope } from "@zag-js/core"
import { expect, test, vi } from "vitest"
import { getNextTriggerEl } from "../src/tabs.dom"

test("finds the next trigger when another component's props replaced the ids", () => {
  // jsdom has no layout, so every element would count as hidden
  vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList)
  const scope = createScope({ id: "x", getRootNode: () => document })
  document.body.innerHTML = `
    <button id="tooltip:1" data-tabs-trigger="x" data-value="a"></button>
    <button id="tooltip:2" data-tabs-trigger="x" data-value="b"></button>
    <button id="tooltip:3" data-tabs-trigger="x" data-value="c"></button>
  `

  expect(getNextTriggerEl(scope, { value: "a" })?.id).toBe("tooltip:2")
})
