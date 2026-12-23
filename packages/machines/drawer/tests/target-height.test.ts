// @vitest-environment jsdom
import { describe, expect, test } from "vitest"
import { getTargetHeight } from "../src/utils/target-height"

interface Options {
  height: number
  style?: string
  endHeight?: string
}

function createEl(options: Options) {
  const { height, style = "", endHeight } = options
  const el = document.createElement("div")
  el.setAttribute("style", style)
  el.getBoundingClientRect = () => ({ height }) as DOMRect
  el.getAnimations = () => {
    if (endHeight == null) return []
    const effect = { getKeyframes: () => [{ height: `${height}px` }, { height: endHeight }] }
    return [{ transitionProperty: "height", effect } as unknown as Animation]
  }
  document.body.appendChild(el)
  return el
}

describe("@zag-js/drawer target height", () => {
  test("uses the measured height when no height transition is running", () => {
    expect(getTargetHeight(createEl({ height: 320 }))).toBe(320)
  })

  test("uses the end height of a running height transition", () => {
    const el = createEl({ height: 380, style: "box-sizing: border-box; padding: 16px", endHeight: "250px" })
    expect(getTargetHeight(el)).toBe(250)
  })

  test("adds padding and border for a content-box element", () => {
    const el = createEl({ height: 380, style: "padding: 16px; border: 1px solid", endHeight: "250px" })
    expect(getTargetHeight(el)).toBe(284)
  })

  test("uses the measured height when the end height is not a length", () => {
    expect(getTargetHeight(createEl({ height: 380, endHeight: "auto" }))).toBe(380)
  })
})
