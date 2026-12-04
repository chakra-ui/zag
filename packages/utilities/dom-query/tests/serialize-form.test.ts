// @vitest-environment jsdom

import { expect, test } from "vitest"
import { serializeForm } from "../src/form"

const form = (html: string) => {
  const el = document.createElement("form")
  el.innerHTML = html
  return el
}

test("serializeForm / reads the form's values by name", () => {
  const el = form(`
    <input name="name" value="Ada" />
    <input name="empty" value="" />
    <input type="checkbox" name="terms" value="yes" checked />
    <input type="checkbox" name="news" value="yes" />
    <input name="disabled" value="x" disabled />
    <select name="tags" multiple>
      <option value="a" selected>a</option>
      <option value="b" selected>b</option>
      <option value="c">c</option>
    </select>
  `)
  expect(serializeForm(el)).toMatchInlineSnapshot(`
    {
      "name": "Ada",
      "tags": [
        "a",
        "b",
      ],
      "terms": "yes",
    }
  `)
})

test("serializeForm / leaves out a file input with no file", () => {
  expect(serializeForm(form(`<input type="file" name="upload" />`))).toEqual({})
})

test("serializeForm / reads names that match object properties", () => {
  const el = form(`
    <input name="constructor" value="a" />
    <input name="toString" value="b" />
    <input name="__proto__" value="c" />
  `)
  const values = serializeForm(el)
  expect(Object.keys(values)).toEqual(["constructor", "toString", "__proto__"])
  expect(values.constructor).toBe("a")
  expect(Object.getPrototypeOf(values)).toBe(Object.prototype)
})

test("serializeForm / gathers a repeated name into an array", () => {
  const el = form(`
    <input type="hidden" name="tags" value="a" />
    <input type="hidden" name="tags" value="b" />
    <input type="hidden" name="tags" value="c" />
  `)
  expect(serializeForm(el)).toEqual({ tags: ["a", "b", "c"] })
})
