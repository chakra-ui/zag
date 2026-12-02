// @vitest-environment jsdom
import { createScope } from "@zag-js/core"
import { expect, test } from "vitest"
import { getItemEl } from "../src/combobox.dom"

test("finds an option in an inline list without a content part", () => {
  const root = document.implementation.createHTMLDocument()
  const scope = createScope({ id: "commands", getRootNode: () => root })
  root.body.innerHTML = `
    <div data-combobox-list="other"><div role="option" data-value="copy">Other</div></div>
    <div data-combobox-list="commands"><div role="option" data-value="copy">Copy</div></div>
  `

  expect(getItemEl(scope, "copy")?.textContent).toBe("Copy")
  expect(getItemEl(scope, "missing")).toBeNull()
})
