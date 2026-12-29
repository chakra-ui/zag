// @vitest-environment jsdom

import { createScope } from "@zag-js/core"
import { afterEach, describe, expect, test } from "vitest"
import { getRegionEl } from "../src/toast.dom"

afterEach(() => {
  document.body.innerHTML = ""
})

describe("toast / region id", () => {
  test("finds its own group when another group has the same placement", () => {
    const first = createScope({ id: "first", getRootNode: () => document })
    const second = createScope({ id: "second", getRootNode: () => document })
    document.body.innerHTML = `
      <div data-toast-group="first" data-placement="bottom-end" data-name="first"></div>
      <div data-toast-group="second" data-placement="bottom-end" data-name="second"></div>
    `

    expect(getRegionEl(first, "bottom-end")?.dataset.name).toBe("first")
    expect(getRegionEl(second, "bottom-end")?.dataset.name).toBe("second")
  })
})
