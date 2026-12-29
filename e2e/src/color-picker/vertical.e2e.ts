import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / vertical", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/vertical")
    await I.seeChannelSliderValue("hue", "180")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("a track click counts from the bottom", async () => {
    await I.clickChannelSliderTrack({ channel: "hue", at: 0.25 })
    await I.seeChannelSliderValue("hue", "90")
    await I.seeChannelSliderThumbAt({ channel: "hue", at: 0.25 })
  })

  test("dragging up raises the value and stops at the top", async () => {
    await I.pressChannelSliderAt({ channel: "alpha", at: 0.25 })
    await I.seeChannelSliderValue("alpha", "0.25")

    await I.moveChannelSliderPointerTo({ channel: "alpha", at: 1.3 })
    await I.releasePointer()
    await I.seeChannelSliderValue("alpha", "1")
  })

  test("arrow up raises the value and arrow down lowers it", async () => {
    await I.focusChannelSliderThumb("hue")

    await I.pressKey("ArrowUp", 3)
    await I.seeChannelSliderValue("hue", "183")

    await I.pressKey("ArrowDown")
    await I.seeChannelSliderValue("hue", "182")
  })

  test("the format trigger goes through the formats and keeps the color", async () => {
    await I.seeValueText("hsla(180, 100%, 50%, 1)")

    await I.clickFormatTrigger()
    await I.seeValueText("rgba(0, 255, 255, 1)")

    await I.clickFormatTrigger()
    await I.clickFormatTrigger()
    await I.clickFormatTrigger()
    await I.clickFormatTrigger()
    await I.seeValueText("hsla(180, 100%, 50%, 1)")
  })
})
