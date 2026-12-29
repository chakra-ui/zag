import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / rgba format", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/inline")
    await controls.select("format", "rgba")
  })

  test("arrow keys step the hue", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight", 30)
    await I.seeChannelSliderValue("hue", "30")
    await I.seeChannelInputValue("hex", "#FF8000", { within: "content" })
  })

  test("page keys step the hue by 15", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("PageUp", 2)
    await I.seeChannelSliderValue("hue", "30")
    await I.pressKey("PageDown")
    await I.seeChannelSliderValue("hue", "15")
  })

  test("Home and End reach the ends of the hue", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("End")
    await I.seeChannelSliderValue("hue", "360")
    await I.pressKey("Home")
    await I.seeChannelSliderValue("hue", "0")
  })

  test("a typed hex moves the hue thumb", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight", 10)
    await I.seeChannelSliderValue("hue", "10")
    await I.fillChannelInput("hex", "#00ff00", { within: "content" })
    await I.pressKey("Enter")
    await I.seeChannelSliderValue("hue", "120")
  })

  test("dragging the area to gray keeps the hue", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("PageUp", 13)
    await I.seeChannelSliderValue("hue", "195")
    const area = await I.grabAreaBox()
    await I.dragAreaThumb({ x: 1, y: area!.height / 2 })
    await I.seeChannelSliderValue("hue", "195")
  })
})
