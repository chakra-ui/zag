import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ColorPickerModel

const formatSelect = (page: Page) => page.getByRole("combobox")
const colorValue = (page: Page) => page.getByLabel("Color value", { exact: true })

test.describe("color-picker / channel inputs", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/channel-inputs")
    await expect(formatSelect(page)).toHaveValue("hsla")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("shows the channels of the chosen format", async ({ page }) => {
    await I.seeChannelInputs(["hue", "saturation", "lightness", "alpha"])
    await I.seeChannelInputValue("lightness", "60")

    await formatSelect(page).selectOption("rgba")
    await I.seeChannelInputs(["red", "green", "blue", "alpha"])
    await I.seeChannelInputValue("red", "59")
    await I.seeChannelInputValue("green", "130")
    await I.seeChannelInputValue("blue", "246")

    await formatSelect(page).selectOption("hsba")
    await I.seeChannelInputs(["hue", "saturation", "brightness", "alpha"])
    await I.seeChannelInputValue("brightness", "96")
  })

  test("a typed value changes only its channel", async ({ page }) => {
    await formatSelect(page).selectOption("rgba")
    await I.seeChannelInputValue("red", "59")

    await I.fillChannelInput("red", "255")
    await I.pressKey("Enter")
    await expect(colorValue(page)).toHaveText("rgba(255, 130, 246, 1)")
    await I.seeChannelInputValue("hex", "#FF82F6", { within: "content" })
  })

  test("arrow keys move one step, and ten with Shift", async ({ page }) => {
    await formatSelect(page).selectOption("rgba")
    await I.seeChannelInputValue("red", "59")

    await I.focusChannelInput("red")
    await I.pressKey("ArrowUp", 2)
    await expect(colorValue(page)).toHaveText("rgba(61, 130, 246, 1)")

    await I.pressKey("Shift+ArrowDown")
    await I.seeChannelInputValue("red", "51")
  })

  test("alpha moves by hundredths", async () => {
    await I.focusChannelInput("alpha")
    await I.pressKey("ArrowDown")
    await I.seeChannelInputValue("alpha", "0.99")

    await I.pressKey("Shift+ArrowDown")
    await I.seeChannelInputValue("alpha", "0.89")
  })

  test("a value past the range stops at its end", async () => {
    await I.fillChannelInput("hue", "999")
    await I.pressKey("Enter")
    await I.seeChannelInputValue("hue", "360")

    await I.fillChannelInput("alpha", "5")
    await I.pressKey("Enter")
    await I.seeChannelInputValue("alpha", "1")
  })

  test("an emptied input goes back to its value", async () => {
    await I.fillChannelInput("lightness", "")
    await I.pressKey("Enter")
    await I.seeChannelInputValue("lightness", "60")
  })
})
