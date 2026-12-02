// @vitest-environment jsdom

import { afterEach, expect, test } from "vitest"
import { getElementText } from "../src/node"

afterEach(() => {
  document.body.innerHTML = ""
})

function render(html: string) {
  document.body.innerHTML = html
  return document.body.firstElementChild!
}

test("reads the visible text, collapsing whitespace", () => {
  expect(getElementText(render(`<li>  New   <b>file</b> </li>`))).toBe("New file")
})

test("skips hidden and aria-hidden parts", () => {
  const el = render(`<li><span aria-hidden="true">📄</span>Rename<kbd hidden>⌘R</kbd></li>`)
  expect(getElementText(el)).toBe("Rename")
})

test("prefers data-valuetext", () => {
  expect(getElementText(render(`<li data-valuetext="Delete">🗑</li>`))).toBe("Delete")
})

test("falls back to aria-label when there's no visible text", () => {
  expect(getElementText(render(`<button aria-label="Close"><svg></svg></button>`))).toBe("Close")
})
