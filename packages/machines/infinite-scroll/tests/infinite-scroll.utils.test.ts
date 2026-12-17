import { describe, expect, test } from "vitest"
import { getRootMargin, toMarginValue } from "../src/infinite-scroll.utils"

describe("toMarginValue", () => {
  test("converts a number to a viewport percentage", () => {
    expect(toMarginValue(1)).toBe("100%")
    expect(toMarginValue(0.5)).toBe("50%")
    expect(toMarginValue(0)).toBe("0%")
  })

  test("passes a css length through untouched", () => {
    expect(toMarginValue("200px")).toBe("200px")
    expect(toMarginValue("10rem")).toBe("10rem")
  })
})

describe("getRootMargin", () => {
  const margin = (overrides: Partial<Parameters<typeof getRootMargin>[0]>) =>
    getRootMargin({ offset: 1, orientation: "vertical", edge: "end", dir: "ltr", ...overrides })

  test("vertical expands only the leading edge", () => {
    expect(margin({ orientation: "vertical", edge: "end" })).toBe("0px 0px 100% 0px")
    expect(margin({ orientation: "vertical", edge: "start" })).toBe("100% 0px 0px 0px")
  })

  test("vertical ignores dir", () => {
    expect(margin({ orientation: "vertical", edge: "end", dir: "rtl" })).toBe("0px 0px 100% 0px")
    expect(margin({ orientation: "vertical", edge: "start", dir: "rtl" })).toBe("100% 0px 0px 0px")
  })

  test("horizontal ltr expands right for end, left for start", () => {
    expect(margin({ orientation: "horizontal", edge: "end", dir: "ltr" })).toBe("0px 100% 0px 0px")
    expect(margin({ orientation: "horizontal", edge: "start", dir: "ltr" })).toBe("0px 0px 0px 100%")
  })

  test("horizontal rtl mirrors ltr", () => {
    expect(margin({ orientation: "horizontal", edge: "end", dir: "rtl" })).toBe("0px 0px 0px 100%")
    expect(margin({ orientation: "horizontal", edge: "start", dir: "rtl" })).toBe("0px 100% 0px 0px")
  })

  test("never expands the cross axis", () => {
    // a horizontal scroller expanded on the block axis reports false positives
    for (const edge of ["start", "end"] as const) {
      for (const dir of ["ltr", "rtl"] as const) {
        const [top, , bottom] = margin({ orientation: "horizontal", edge, dir }).split(" ")
        expect([top, bottom]).toEqual(["0px", "0px"])
      }
    }
  })

  test("accepts a css length offset", () => {
    expect(margin({ offset: "250px" })).toBe("0px 0px 250px 0px")
  })
})
