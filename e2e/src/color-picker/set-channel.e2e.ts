import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / set-channel", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/set-channel")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("the slider, input and value text should agree on the hue of a gray", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight", 3)
    await I.seeChannelSliderValue("hue", "3")
    await I.seeChannelSliderValueText("hue", "3°")
    await I.seeChannelInputValue("hue", "3")
    await I.seeValueText("rgba(128, 128, 128, 1)")
  })

  test("typing a hue on a gray should apply once it has saturation", async () => {
    await I.fillChannelInput("hue", "120")
    await I.pressKey("Enter")
    await I.seeChannelSliderValue("hue", "120")
    await I.seeValueText("rgba(128, 128, 128, 1)")

    await I.fillChannelInput("saturation", "100")
    await I.pressKey("Enter")
    await I.seeValueText("rgba(0, 128, 0, 1)")
  })

  test("setChannelValue should keep the hue of a gray", async ({ ui }) => {
    await ui.clickButton("Set hue to 120")
    await I.seeChannelSliderValue("hue", "120")
    await I.seeChannelInputValue("hue", "120")

    await ui.clickButton("Set saturation to 100")
    await I.seeValueText("rgba(0, 128, 0, 1)")
  })

  test("setAlpha should keep the hue of a gray", async ({ ui }) => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight", 3)
    await ui.clickButton("Set alpha to 0.5")
    await I.seeValueText("rgba(128, 128, 128, 0.5)")
    await I.seeChannelSliderValue("hue", "3")
  })
})
