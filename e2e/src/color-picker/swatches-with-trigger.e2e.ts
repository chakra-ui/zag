import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / swatches-with-trigger", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/swatches-with-trigger")
  })

  test("should save the current color as a swatch once", async ({ ui }) => {
    await I.seeNumberOfSwatchTriggers(3)
    await I.clickTrigger()
    await I.seeContent()
    await I.fillChannelInput("hex", "#a855f7", { within: "content" })
    await I.pressKey("Enter")
    await I.seeValueText("rgba(168, 85, 247, 1)")

    await ui.clickButton("Save")
    await I.seeNumberOfSwatchTriggers(4)
    await I.seeSwatchTriggerIsChecked({ value: "#A855F7" })

    await ui.clickButton("Save")
    await I.seeNumberOfSwatchTriggers(4)
  })

  test("should select a preset swatch", async () => {
    await I.clickSwatchTrigger({ value: "#EF4444" })
    await I.seeValueText("rgba(239, 68, 68, 1)")
  })
})
