// @vitest-environment jsdom
import { createScope } from "@zag-js/core"
import { afterEach, expect, test } from "vitest"
import { getItemContainerEl, getItemEl } from "../src/combobox.dom"

afterEach(() => {
  document.body.innerHTML = ""
})

const scope = createScope({ id: "commands", getRootNode: () => document })

test("finds an option in an inline list without a content part", () => {
  document.body.innerHTML = `
    <div data-combobox-list="other"><div role="option" data-value="copy">Other</div></div>
    <div data-combobox-list="commands"><div role="option" data-value="copy">Copy</div></div>
  `
  expect(getItemEl(scope, "copy")?.textContent).toBe("Copy")
  expect(getItemEl(scope, "missing")).toBeNull()
})

test("prefers the content part when it's rendered", () => {
  document.body.innerHTML = `
    <div data-combobox-content="commands"><div data-combobox-list="commands"></div></div>
  `
  expect(getItemContainerEl(scope)?.hasAttribute("data-combobox-content")).toBe(true)
})

test("has no item container while nothing is rendered", () => {
  expect(getItemContainerEl(scope)).toBeNull()
})
