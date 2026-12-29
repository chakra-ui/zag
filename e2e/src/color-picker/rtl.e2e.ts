import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / rtl", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/rtl")
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
  })

  test("the sliders start from the right", async () => {
    await I.clickChannelSliderTrack({ channel: "hue", at: 0.25 })
    await I.seeChannelSliderValue("hue", "270")
    await I.seeChannelSliderThumbAt({ channel: "hue", at: 0.25 })
  })

  test("arrow left raises a slider and arrow right lowers it", async () => {
    await I.clickChannelSliderTrack({ channel: "hue", at: 0.5 })
    await I.seeChannelSliderValue("hue", "180")

    await I.pressKey("ArrowLeft", 3)
    await I.seeChannelSliderValue("hue", "183")

    await I.pressKey("ArrowRight")
    await I.seeChannelSliderValue("hue", "182")
  })

  test("the area starts from the right", async () => {
    await I.clickArea({ x: 0.25, y: 0.5 })
    await I.seeAreaThumbAt({ x: 0.25, y: 0.5 })
    await I.seeChannelInputValue("saturation", "75")

    await I.pressKey("ArrowLeft")
    await I.seeChannelInputValue("saturation", "76")
  })
})
