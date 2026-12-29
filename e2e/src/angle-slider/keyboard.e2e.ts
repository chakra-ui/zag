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
})
