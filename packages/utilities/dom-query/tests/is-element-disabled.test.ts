// @vitest-environment jsdom

import { expect, test } from "vitest"
import { isElementDisabled } from "../src"

function button(attr?: { name: string; value: string }) {
  const el = document.createElement("button")
  if (attr) el.setAttribute(attr.name, attr.value)
  return el
}

test("a natively disabled element is disabled", () => {
  expect(isElementDisabled(button({ name: "disabled", value: "" }))).toBe(true)
})

test("aria-disabled true is disabled", () => {
  expect(isElementDisabled(button({ name: "aria-disabled", value: "true" }))).toBe(true)
})

test("aria-disabled false is not disabled", () => {
  expect(isElementDisabled(button({ name: "aria-disabled", value: "false" }))).toBe(false)
})

test("data-disabled is disabled", () => {
  expect(isElementDisabled(button({ name: "data-disabled", value: "" }))).toBe(true)
})

test("data-disabled false is not disabled", () => {
  expect(isElementDisabled(button({ name: "data-disabled", value: "false" }))).toBe(false)
})

test("a plain element or a non-element is not disabled", () => {
  expect(isElementDisabled(button())).toBe(false)
  expect(isElementDisabled(null)).toBe(false)
  expect(isElementDisabled(window)).toBe(false)
})
