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
