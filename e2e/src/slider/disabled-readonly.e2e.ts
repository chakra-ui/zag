import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

test.describe("slider / disabled and read-only", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range")
  })

  test("disabled: ignores presses and drags, and can't be tabbed to", async ({ controls }) => {
    await controls.bool("disabled")
    await I.clickControl({ percent: 80 })
    await I.dragThumb({ index: 0, percent: 40 })
    await I.seeValueText("20 – 60")
    await I.dontSeeThumbIsTabbable(0)
  })

  test("read-only: can be focused but not changed", async ({ controls }) => {
    await controls.bool("readOnly")
    await I.focusThumb(0)
    await I.seeThumbIsFocused(0)
    await I.pressKey("ArrowRight")
    await I.pressKey("End")
    await I.clickControl({ percent: 80 })
    await I.dragThumb({ index: 0, percent: 40 })
    await I.seeValueText("20 – 60")
  })
})
