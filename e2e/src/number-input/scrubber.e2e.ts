import { expect, type Page, test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"

let I: NumberInputModel

// Pointer lock is granted on Linux but not macOS, and skews synthetic mouse deltas once engaged
function stubPointerLock(page: Page) {
  return page.evaluate(() => {
    Element.prototype.requestPointerLock = () => Promise.resolve()
  })
}

async function scrubBy(page: Page, offset: { x: number; y: number }) {
  await stubPointerLock(page)
  await I.dragScrubber(offset)
}

test.describe("number input / scrubbing", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/scrubber")
  })

  test("scrub: should update value on scrubbing", async ({ page }) => {
    await I.fillInput("50")
    // 2px per step
    await scrubBy(page, { x: 20, y: 0 })
    await I.seeInputValueCloseTo({ value: 60 })
    await scrubBy(page, { x: -40, y: 0 })
    await I.seeInputValueCloseTo({ value: 40 })
  })

  test("rtl: scrubbing should be mirrored", async ({ page, controls }) => {
    await controls.select("dir", "rtl")
    await I.fillInput("50")
    // 2px per step
    await scrubBy(page, { x: 20, y: 0 })
    await I.seeInputValueCloseTo({ value: 40 })
    await scrubBy(page, { x: -40, y: 0 })
    await I.seeInputValueCloseTo({ value: 60 })
  })

  test("should keep scrubbing when the pixel sensitivity is 0", async ({ page, controls }) => {
    await controls.num("scrubberPixelSensitivity", "0")
    await I.fillInput("5")
    await I.blurInput()
    await scrubBy(page, { x: 20, y: 0 })
    // a broken sensitivity stops after the first step, at 6
    const value = Number(await I.grabInputValue())
    expect(value).toBeGreaterThan(10)
  })

  test("should not scrub a read-only field", async ({ page, controls }) => {
    await I.fillInput("5")
    await I.blurInput()
    await controls.bool("readOnly")
    await scrubBy(page, { x: 40, y: 0 })
    await I.seeInputValue("5")
  })

  test("should scrub up when dragging up in vertical mode", async ({ page, controls }) => {
    await controls.select("scrubberDirection", "vertical")
    await I.fillInput("50")
    await scrubBy(page, { x: 0, y: -20 })
    await I.seeInputValueCloseTo({ value: 60 })
  })
})
