import { AngleSliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AngleSliderModel

test.describe("angle-slider / keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new AngleSliderModel({ page })
    await page.goto("/angle-slider/basic")
  })

  test("arrows and page keys step the angle", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowUp")
    await I.seeValueText("1deg")

    await I.pressKey("ArrowRight")
    await I.seeValueText("2deg")

    await I.pressKey("PageUp")
    await I.seeValueText("12deg")

    await I.pressKey("PageDown")
    await I.seeValueText("2deg")

    await I.pressKey("ArrowDown")
    await I.seeValueText("1deg")
  })

  test("Home and End go to the first and last angle", async () => {
    await I.focusThumb()

    await I.pressKey("End")
    await I.seeValueText("359deg")

    await I.pressKey("Home")
    await I.seeValueText("0deg")
  })

  test("arrow keys wrap around the top", async () => {
    await I.focusThumb()

    await I.pressKey("ArrowLeft")
    await I.seeValue(359)

    await I.pressKey("ArrowRight")
    await I.seeValue(0)
  })

  test("page keys stop at the top before going past it", async () => {
    await I.clickControl({ degrees: 355 })
    await I.seeValueCloseTo({ degrees: 355, within: 2 })

    await I.pressKey("PageUp")
    await I.seeValue(0)

    await I.pressKey("PageDown")
    await I.seeValue(359)
  })

  test("the thumb's range ends at the last angle", async () => {
    await I.seeThumbRange({ min: 0, max: 359 })
  })
})
