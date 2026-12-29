import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / oklab", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/oklab")
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
  })

  test("a negative value can be typed", async () => {
    await I.focusChannelInput("b", { within: "content" })
    await I.type("-0.12")
    await I.seeChannelInputValue("b", "-0.12", { within: "content" })

    await I.pressKey("Enter")
    await I.seeChannelInputValue("b", "-0.12", { within: "content" })
  })

  test("a negative value can be edited", async () => {
    await I.focusChannelInput("a", { within: "content" })
    await I.pressKey("End")
    await I.pressKey("Backspace")
    await I.type("5")
    await I.pressKey("Enter")
    await I.seeChannelInputValue("a", "-0.05", { within: "content" })
  })

  test("a value past the range stops at its end", async () => {
    await I.fillChannelInput("a", "-3", { within: "content" })
    await I.pressKey("Enter")
    await I.seeChannelInputValue("a", "-0.4", { within: "content" })
  })
})
