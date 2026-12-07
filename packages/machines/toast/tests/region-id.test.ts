// @vitest-environment jsdom

import type { Scope } from "@zag-js/core"
import { afterEach, describe, expect, test } from "vitest"
import { getRegionEl, getRegionId } from "../src/toast.dom"

function createScope(id: string) {
  return { id, getById: (id: string) => document.getElementById(id) } as unknown as Scope
}

afterEach(() => {
  document.body.innerHTML = ""
})

describe("toast / region id", () => {
  test("finds its own group when another group has the same placement", () => {
    const first = createScope("first")
    const second = createScope("second")
    document.body.innerHTML = `
      <div id="${getRegionId(first, "bottom-end")}" data-name="first"></div>
      <div id="${getRegionId(second, "bottom-end")}" data-name="second"></div>
    `

    expect(getRegionEl(first, "bottom-end")?.dataset.name).toBe("first")
    expect(getRegionEl(second, "bottom-end")?.dataset.name).toBe("second")
  })
})
