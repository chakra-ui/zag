// @vitest-environment jsdom

import { afterEach, expect, test } from "vitest"
import { escapeSelectorValue } from "../src/query"

afterEach(() => {
  document.body.innerHTML = ""
})

function findByValue(value: string) {
  return document.querySelector(`[data-value="${escapeSelectorValue(value)}"]`)
}

function addWithValue(value: string) {
  const el = document.createElement("div")
  el.setAttribute("data-value", value)
  document.body.append(el)
  return el
}

test("matches a plain value", () => {
  const el = addWithValue("apple")
  expect(findByValue("apple")).toBe(el)
})

test("matches a value with double quotes", () => {
  const el = addWithValue('say "hi"')
  expect(findByValue('say "hi"')).toBe(el)
})

test("matches a value with a backslash", () => {
  const el = addWithValue("C:\\path")
  expect(findByValue("C:\\path")).toBe(el)
})

test("matches a value with a newline", () => {
  const el = addWithValue("line\nbreak")
  expect(findByValue("line\nbreak")).toBe(el)
})

test("matches a unicode value", () => {
  const el = addWithValue("café 🍎")
  expect(findByValue("café 🍎")).toBe(el)
})

test("escapes like a browser serializes a CSS string", () => {
  expect(escapeSelectorValue('a"b\\c')).toBe('a\\"b\\\\c')
  expect(escapeSelectorValue("a\nb")).toBe("a\\a b")
  expect(escapeSelectorValue(42)).toBe("42")
})
