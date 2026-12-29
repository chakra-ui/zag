import { SliderModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SliderModel

test.describe("slider / thumb collision", () => {
  // values [20, 60]
  test.beforeEach(async ({ page }) => {
    I = new SliderModel({ page })
    await page.goto("/slider/range")
  })

  test("pushes the other thumb", async ({ controls }) => {
    await controls.select("thumbCollisionBehavior", "push")
    await I.dragThumb({ index: 0, percent: 80 })
    await I.seeThumbValue({ index: 0, value: 80 })
    await I.seeThumbValue({ index: 1, value: 80 })
  })

  test("swaps with the other thumb", async ({ controls }) => {
    await controls.select("thumbCollisionBehavior", "swap")
    await I.dragThumb({ index: 0, percent: 80 })
    await I.seeThumbValue({ index: 0, value: 60 })
    await I.seeThumbValue({ index: 1, value: 80 })
  })
})
