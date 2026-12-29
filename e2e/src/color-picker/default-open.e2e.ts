import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / default open", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/default-open")
  })

  test("[defaultOpen] starts open and can be closed", async () => {
    await I.seeContent()

    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeContent()
  })
})
