import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ColorPickerModel

const output = (page: Page, label: string) => page.getByLabel(label, { exact: true })

test.describe("color-picker / hex-value", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/hex-value")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("arrow keys should move the hue when the hex stays the same", async ({ page }) => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight")
    await I.seeChannelSliderValue("hue", "222")
    await I.seeChannelSliderValueText("hue", "222°")
    await expect(output(page, "Hex value")).toHaveText("#111827")

    await I.pressKey("ArrowRight", 9)
    await I.seeChannelSliderValue("hue", "231")
    await expect(output(page, "Hex value")).toHaveText("#111427")
  })

  test("arrow keys should move the hue of a slider with its own format", async ({ page }) => {
    await page.getByLabel("Slider format").selectOption("hsla")
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight", 2)
    await I.seeChannelSliderValue("hue", "223")
    await I.seeChannelSliderValueText("hue", "223°")
  })

  test("a new hex from the parent should replace the edited hue", async ({ ui }) => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight")
    await I.seeChannelSliderValue("hue", "222")

    await ui.clickButton("Set to #336699")
    await I.seeChannelSliderValue("hue", "210")
  })
})
