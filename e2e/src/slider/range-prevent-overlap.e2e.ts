import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

test.describe("slider / minimum gap", () => {
  // values [9, 17] of 24, at least 4 apart
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range-prevent-overlap")
  })

  test("[keyboard] keys stop at the gap", async () => {
    await I.focusThumb(0)
    await I.pressKey("End")
    await I.seeThumbValue({ index: 0, value: 13 })
    await I.pressKey("ArrowRight")
    await I.seeThumbValue({ index: 0, value: 13 })

    await I.pressKey("Home")
    await I.focusThumb(1)
    await I.pressKey("Home")
    await I.seeThumbValue({ index: 1, value: 4 })
  })

  test("[keyboard] a large step goes as far as the gap allows", async () => {
    await I.focusThumb(0)
    await I.pressKey("PageUp")
    await I.seeThumbValue({ index: 0, value: 13 })
  })

  test("[pointer] a drag stops at the gap", async () => {
    await I.dragThumb({ index: 0, percent: 100 })
    await I.seeThumbValue({ index: 0, value: 13 })
    await I.seeThumbValue({ index: 1, value: 17 })
  })
})
