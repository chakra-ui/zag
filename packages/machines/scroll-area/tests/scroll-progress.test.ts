import { describe, expect, test } from "vitest"
import { getScrollProgress } from "../src/utils/scroll-progress"

const createViewport = (scrollLeft: number) =>
  ({
    scrollLeft,
    scrollTop: 0,
    scrollWidth: 500,
    clientWidth: 100,
    scrollHeight: 100,
    clientHeight: 100,
  }) as HTMLElement

describe("getScrollProgress", () => {
  test("measures from the left in ltr", () => {
    expect(getScrollProgress(createViewport(0), 0, "ltr").x).toBe(0)
    expect(getScrollProgress(createViewport(100), 0, "ltr").x).toBe(0.25)
    expect(getScrollProgress(createViewport(400), 0, "ltr").x).toBe(1)
  })

  test("measures from the right in rtl", () => {
    expect(getScrollProgress(createViewport(0), 0, "rtl").x).toBe(0)
    expect(getScrollProgress(createViewport(-100), 0, "rtl").x).toBe(0.25)
    expect(getScrollProgress(createViewport(-400), 0, "rtl").x).toBe(1)
  })

  test("stays at the start when the browser overscrolls in rtl", () => {
    expect(getScrollProgress(createViewport(20), 0, "rtl").x).toBe(0)
  })
})
