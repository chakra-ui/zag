import { expect, test } from "vitest"
import { parseColor } from "../src"

test.each([
  ["mediumpurple", "#9370DB"],
  ["palevioletred", "#DB7093"],
  ["lightgray", "#D3D3D3"],
  ["lightgrey", "#D3D3D3"],
  ["darkgray", "#A9A9A9"],
  ["darkgrey", "#A9A9A9"],
])("parses the named color %s", (name, hex) => {
  expect(parseColor(name).toString("hex")).toBe(hex)
})
