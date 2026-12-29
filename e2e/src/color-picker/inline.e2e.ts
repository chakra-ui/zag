import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ColorPickerModel

const swatch = (page: Page) => page.locator("[data-color-picker-swatch-trigger]").first()

test.describe("color-picker / inline", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/inline")
  })

  test("shows the content without a dialog, and stays open", async ({ page }) => {
    await I.seeContent()
    await expect(page.getByRole("dialog")).toHaveCount(0)

    await I.focusAreaThumb()
    await I.pressKey("Escape")
    await I.clickOutside()
    await I.seeContent()
  })

  test("[disabled] nothing can be focused or changed", async ({ page, controls }) => {
    await controls.bool("disabled")
    await I.seeAreaThumbIsDisabled()
    await I.seeChannelSliderThumbIsDisabled("hue")
    await I.seeChannelInputIsDisabled("hex")
    await expect(swatch(page)).toBeDisabled()
    await expect(page.locator("[data-color-picker-area-thumb]")).not.toHaveAttribute("tabindex")

    await I.dragAreaThumb({ x: 20, y: 20 })
    await I.clickChannelSliderTrack({ channel: "hue", at: 0.5 })
    await I.seeChannelInputValue("hex", "#FF0000")
  })

  test("[readOnly] the thumbs take focus but nothing changes", async ({ page, controls }) => {
    await controls.bool("readOnly")
    await I.seeChannelInputIsReadOnly("hex")
    await expect(swatch(page)).toBeDisabled()

    await I.dragAreaThumb({ x: 20, y: 20 })
    await I.clickChannelSliderTrack({ channel: "hue", at: 0.5 })

    await I.focusAreaThumb()
    await I.seeAreaThumbIsFocused()
    await I.pressKey("ArrowLeft", 5)

    await I.focusChannelSliderThumb("hue")
    await I.seeChannelSliderThumbIsFocused("hue")
    await I.pressKey("End")

    await I.seeChannelInputValue("hex", "#FF0000")
  })
})
