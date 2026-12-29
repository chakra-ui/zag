import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / input only", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/input-only")
  })

  test("the hex input works without a popup", async ({ page }) => {
    await expect(page.locator("[data-color-picker-content]")).toHaveCount(0)

    await I.fillChannelInput("hex", "#00ff00")
    await I.pressKey("Enter")
    await I.seeValueText("rgba(0, 255, 0, 1)")
  })
})
