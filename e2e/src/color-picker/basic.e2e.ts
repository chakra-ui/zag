import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()

    await I.clickTrigger()
    await I.seeContent()
    await I.checkAccessibility()
  })

  test("the trigger opens it and focuses the area, then closes it", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeAreaThumbIsFocused()

    await I.clickTrigger()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("Escape closes it and focuses the trigger", async () => {
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("a press outside closes it and focuses the trigger", async () => {
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()

    await I.clickOutside()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("Tab moves from the area to each slider", async () => {
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()

    await I.pressKey("Tab")
    await I.seeChannelSliderThumbIsFocused("hue")

    await I.pressKey("Tab")
    await I.seeChannelSliderThumbIsFocused("alpha")
  })

  test("clicking the label focuses the hex input", async () => {
    await I.clickLabel()
    await I.seeChannelInputIsFocused("hex", { within: "control" })
  })

  test("[invalid] marks the inputs and thumbs", async ({ controls }) => {
    await controls.bool("invalid")
    await I.seeIsInvalid()

    await I.clickTrigger()
    await I.seeContent()
    await I.seeAreaThumbIsInvalid()
    await I.seeChannelSliderThumbIsInvalid("hue")
  })

  test("a drag that ends outside the area keeps it open", async () => {
    await I.clickTrigger()
    await I.seeContent()

    await I.pressAreaAt({ x: 0.5, y: 0.5 })
    await I.moveAreaPointerTo({ x: 1.2, y: 1.2 })
    await I.releasePointer()
    await I.seeContent()
  })

  test("a swatch sets the color", async () => {
    await I.clickTrigger()
    await I.clickSwatchTrigger()
    await I.seeChannelInputValue("hex", "#F47373")
  })

  test("resetting the form restores the first color", async ({ page, ui }) => {
    await I.clickTrigger()
    await I.clickSwatchTrigger()
    await I.seeChannelInputValue("hex", "#F47373")
    await I.clickOutside()

    await ui.clickButton("Reset")
    await I.seeChannelInputValue("hex", "#FF0000")
    await expect(page.locator('input[name="color"]')).toHaveValue("hsla(0, 100%, 50%, 1)")
  })
})
