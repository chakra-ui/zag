import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

test.describe("slider / controlled range", () => {
  // values [200, 600] of 1000
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range-controlled")
  })

  test("presets move both thumbs past their old positions", async ({ ui }) => {
    await ui.clickButton("$500+")
    await I.seeThumbValue({ index: 0, value: 500 })
    await I.seeThumbValue({ index: 1, value: 1000 })

    await ui.clickButton("Under $250")
    await I.seeThumbValue({ index: 0, value: 0 })
    await I.seeThumbValue({ index: 1, value: 250 })
  })

  test("keys continue from the preset", async ({ ui }) => {
    await ui.clickButton("$500+")
    await I.focusThumb(0)
    await I.pressKey("ArrowRight")
    await I.seeThumbValue({ index: 0, value: 510 })
  })
})
