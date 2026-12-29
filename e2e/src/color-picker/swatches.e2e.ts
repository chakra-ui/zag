import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ColorPickerModel

const swatch = (page: Page, value: string) => page.locator(`[data-color-picker-swatch-trigger][data-value="${value}"]`)

test.describe("color-picker / swatches", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/swatches")
  })

  test("the trigger is named after the label, then its own label", async ({ page }) => {
    await expect(page.locator("[data-color-picker-trigger]")).toHaveAccessibleName(
      "Brand color select color. current color is rgba(59, 130, 246, 1)",
    )
  })

  test("only the swatch matching the color is checked", async ({ page }) => {
    await I.clickTrigger()
    await I.seeSwatchTriggerIsChecked({ value: "#3B82F6" })
    await expect(swatch(page, "#3B82F6").locator("[data-color-picker-swatch-indicator]")).toBeVisible()

    await I.dontSeeSwatchTriggerIsChecked({ value: "#EF4444" })
    await expect(swatch(page, "#EF4444").locator("[data-color-picker-swatch-indicator]")).toBeHidden()
  })

  test("[closeOnSelect] a click picks it, closes, and focuses the trigger", async () => {
    await I.clickTrigger()
    await I.clickSwatchTrigger({ value: "#EF4444" })
    await I.dontSeeContent()
    await I.seeChannelInputValue("hex", "#EF4444")
    await I.seeTriggerIsFocused()

    await I.clickTrigger()
    await I.seeSwatchTriggerIsChecked({ value: "#EF4444" })
  })

  test("[closeOnSelect] Enter picks it, closes, and focuses the trigger", async ({ page }) => {
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()

    await swatch(page, "#EF4444").focus()
    await I.pressKey("Enter")
    await I.dontSeeContent()
    await I.seeChannelInputValue("hex", "#EF4444")
    await I.seeTriggerIsFocused()
  })
})
