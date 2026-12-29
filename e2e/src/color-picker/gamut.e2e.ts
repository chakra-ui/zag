import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / oklch gamut", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/oklch")
  })

  test("the area stays painted after the oklch chroma slider moves", async ({ page }) => {
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
    await I.dragChannelSliderThumb({ channel: "chroma", at: 1 })
    await expect(page.locator("[data-color-picker-area-background]")).not.toHaveCSS("background-image", "none")
  })

  test("a track click after a committed input keeps the slider's value", async () => {
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
    await I.fillChannelInput("chroma", "0.1", { within: "content" })
    await I.pressKey("Enter")
    await I.clickChannelSliderTrack({ channel: "chroma", at: 0.5 })
    await I.seeChannelInputValue("chroma", "0.25", { within: "content" })
  })

  test("without a gamut, a typed chroma is kept", async () => {
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
    await I.fillChannelInput("chroma", "0.4", { within: "content" })
    await I.pressKey("Enter")
    await I.seeChannelInputValue("chroma", "0.4", { within: "content" })
  })

  test("an sRGB gamut brings a typed chroma inside sRGB", async ({ ui, controls }) => {
    await ui.clickControls()
    await controls.select("gamut", "srgb")
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
    await I.fillChannelInput("chroma", "0.4", { within: "content" })
    await I.pressKey("Enter")
    await I.seeChannelInputValue("chroma", "0.193", { within: "content" })
  })

  test("a P3 gamut keeps more chroma than sRGB", async ({ ui, controls }) => {
    await ui.clickControls()
    await controls.select("gamut", "p3")
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
    await I.fillChannelInput("chroma", "0.4", { within: "content" })
    await I.pressKey("Enter")
    await I.seeChannelInputValue("chroma", "0.218", { within: "content" })
  })

  test("the slider thumb follows the pointer past the edge, then settles on the value", async ({ ui, controls }) => {
    await ui.clickControls()
    await controls.select("gamut", "srgb")
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()

    await I.pressChannelSliderAt({ channel: "chroma", at: 0.5 })
    await I.moveChannelSliderPointerTo({ channel: "chroma", at: 0.9 })
    await I.seeChannelSliderThumbAt({ channel: "chroma", at: 0.9 })

    await I.releasePointer()
    await I.seeChannelSliderThumbAt({ channel: "chroma", at: 0.386 })
  })
})
