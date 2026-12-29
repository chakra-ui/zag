import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ColorPickerModel

const submitted = (page: Page) => page.getByLabel("Submitted value", { exact: true })

test.describe("color-picker / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/form")
  })

  test("submits the color under its name", async ({ page, ui }) => {
    await expect(page.locator('input[name="color"]')).toHaveAttribute("required", "")
    await ui.clickButton("Submit")
    await expect(submitted(page)).toHaveText("rgba(59, 130, 246, 1)")

    await I.fillChannelInput("hex", "#ff0000")
    await I.pressKey("Enter")
    await ui.clickButton("Submit")
    await expect(submitted(page)).toHaveText("rgba(255, 0, 0, 1)")
  })

  test("submits a color set by dragging", async ({ page, ui }) => {
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
    await I.dragAreaThumb({ x: -10, y: -10 })
    await I.seeChannelInputValue("hex", "#FFFFFF")
    await I.pressKey("Escape")

    await ui.clickButton("Submit")
    await expect(submitted(page)).toHaveText("rgba(255, 255, 255, 1)")
  })

  test("a reset restores the first color, and submits it", async ({ page, ui }) => {
    await I.fillChannelInput("hex", "#ff0000")
    await I.pressKey("Enter")
    await I.seeChannelInputValue("hex", "#FF0000")

    await ui.clickButton("Reset")
    await I.seeChannelInputValue("hex", "#3B82F6")

    await ui.clickButton("Submit")
    await expect(submitted(page)).toHaveText("rgba(59, 130, 246, 1)")
  })
})
