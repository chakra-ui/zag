import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ColorPickerModel

/** The swatch in the content previews the color, alpha included */
function seeSwatchColor(page: Page, color: string) {
  return expect(page.locator("[data-color-picker-content] [data-color-picker-swatch]")).toHaveCSS(
    "background-color",
    color,
  )
}

test.describe("color-picker / channel sliders", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/channel-sliders")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should render the initial channel values", async ({ page }) => {
    await I.seeChannelSliderValueText("hue", "210°")
    await I.seeChannelSliderValueText("alpha", "80%")
    await I.seeValueText("hsla(210, 90%, 55%, 0.8)")
    await I.seeChannelInputValue("hex", "#258CF4", { within: "content" })
    await seeSwatchColor(page, "rgba(37, 140, 244, 0.8)")
  })

  test("arrow keys on the hue thumb should update the hue", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight", 5)
    await I.seeChannelSliderValue("hue", "215")
    await I.seeChannelSliderValueText("hue", "215°")
    await I.seeValueText("hsla(215, 90%, 55%, 0.8)")

    await I.pressKey("ArrowLeft", 10)
    await I.seeChannelSliderValueText("hue", "205°")
  })

  test("arrow keys on the alpha thumb should update the alpha", async ({ page }) => {
    await I.focusChannelSliderThumb("alpha")
    await I.pressKey("ArrowLeft", 3)
    await I.seeChannelSliderValue("alpha", "0.77")
    await I.seeChannelSliderValueText("alpha", "77%")
    await I.seeValueText("hsla(210, 90%, 55%, 0.77)")
    await seeSwatchColor(page, "rgba(37, 140, 244, 0.77)")
  })

  test("home and end on the hue thumb should jump to the bounds", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("Home")
    await I.seeChannelSliderValueText("hue", "0°")
    await I.pressKey("End")
    await I.seeChannelSliderValueText("hue", "360°")
  })

  test("dragging the hue slider should update the color", async ({ page }) => {
    await I.dragChannelSliderThumb({ channel: "hue", at: 0.25 })
    await I.seeChannelSliderValueText("hue", "90°")
    await I.seeValueText("hsla(90, 90%, 55%, 0.8)")
    await I.seeChannelInputValue("hex", "#8CF425", { within: "content" })
    await seeSwatchColor(page, "rgba(140, 244, 37, 0.8)")
  })

  test("dragging the alpha slider should update the alpha", async ({ page }) => {
    await I.dragChannelSliderThumb({ channel: "alpha", at: 0.4 })
    await I.seeChannelSliderValueText("alpha", "40%")
    await I.seeValueText("hsla(210, 90%, 55%, 0.4)")
    await I.seeChannelInputValue("hex", "#258CF4", { within: "content" })
    await seeSwatchColor(page, "rgba(37, 140, 244, 0.4)")
  })

  test("clicking a slider label should focus its thumb", async () => {
    await I.clickChannelSliderLabel("alpha")
    await I.seeChannelSliderThumbIsFocused("alpha")
  })

  test("typing a hex value should update the hue slider", async () => {
    await I.fillChannelInput("hex", "#ff0000", { within: "content" })
    await I.pressKey("Enter")
    await I.seeChannelSliderValueText("hue", "0°")
    await I.seeChannelSliderValueText("alpha", "80%")
  })

  test("clicking the track focuses the thumb without a focus ring", async () => {
    await I.clickChannelSliderTrack({ channel: "hue", at: 0.7 })
    await I.dontSeeChannelSliderThumbFocusRing("hue")
  })

  test("dragging past the ends stops at them", async () => {
    await I.pressChannelSliderAt({ channel: "alpha", at: 0.5 })
    await I.moveChannelSliderPointerTo({ channel: "alpha", at: -0.3 })
    await I.seeChannelSliderValueText("alpha", "0%")

    await I.moveChannelSliderPointerTo({ channel: "alpha", at: 1.3 })
    await I.releasePointer()
    await I.seeChannelSliderValueText("alpha", "100%")
  })

  test("Shift and page keys move the alpha further", async () => {
    await I.focusChannelSliderThumb("alpha")

    await I.pressKey("Shift+ArrowLeft")
    await I.seeChannelSliderValueText("alpha", "70%")

    await I.pressKey("PageDown")
    await I.seeChannelSliderValueText("alpha", "60%")
  })
})
