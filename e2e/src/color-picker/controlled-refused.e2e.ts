import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/controlled-refused")
  })

  test("a refused channel value goes back to the kept one", async () => {
    await I.fillChannelInput("hue", "120")
    await I.pressKey("Enter")

    await I.seeChannelInputValue("hue", "0")
  })

  test("a refused hex value goes back to the kept one on blur", async () => {
    await I.fillChannelInput("hex", "#00FF00")
    await I.clickOutside()

    await I.seeChannelInputValue("hex", "#FF0000")
  })

  test("a refused format keeps the native select on the kept one", async ({ page }) => {
    const formatSelect = page.getByRole("combobox")

    await formatSelect.selectOption("rgba")

    await expect(formatSelect).toHaveValue("hsla")
  })
})
