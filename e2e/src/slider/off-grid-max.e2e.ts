import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

test.describe("slider / off-grid max", () => {
  test.beforeEach(async ({ page, controls, ui }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/basic")
    await ui.clickControls()
    await controls.num("step", "3")
  })

  test("End and Home land on the step grid", async () => {
    await I.focusThumb()
    await I.pressKey("End")
    await I.seeThumbValue({ index: 0, value: 99 })
    await I.pressKey("ArrowLeft")
    await I.seeThumbValue({ index: 0, value: 96 })
    await I.pressKey("Home")
    await I.seeThumbValue({ index: 0, value: 0 })
  })
})
