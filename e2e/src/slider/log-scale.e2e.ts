import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

test.describe("slider / log scale", () => {
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/log-scale")
  })

  test("places the value along the scale", async () => {
    await I.seeThumbValue({ index: 0, value: 440 })
    // 440 Hz sits at 44.75% of a 20 Hz – 20 kHz log track
    await I.seeRangeInsetPercent({ start: 0, end: 55.25 })
  })

  test("a press at the middle of the track picks the geometric middle", async () => {
    await I.clickControl({ percent: 50 })
    await I.seeThumbValue({ index: 0, value: 632 })
  })

  test("arrow keys move 1% of the track and page keys 10%", async () => {
    await I.focusThumb()
    await I.pressKey("ArrowRight")
    await I.seeThumbValue({ index: 0, value: 471 })
    await I.pressKey("ArrowLeft")
    await I.seeThumbValue({ index: 0, value: 440 })
    await I.pressKey("PageUp")
    await I.seeThumbValue({ index: 0, value: 878 })
  })

  test("Home and End reach the ends", async () => {
    await I.focusThumb()
    await I.pressKey("End")
    await I.seeThumbValue({ index: 0, value: 20000 })
    await I.pressKey("Home")
    await I.seeThumbValue({ index: 0, value: 20 })
  })
})
