import { test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"

let I: NumberInputModel

test.describe("number input / formatting", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

  test("should step a currency value and keep its format", async ({ controls }) => {
    await controls.select("formatOptions.style", "currency")
    await I.fillInput("5")
    await I.blurInput()
    await I.seeInputValue("$5.00")
    await I.focusInput()
    await I.pressKey("ArrowUp")
    await I.seeInputValue("$6.00")
    await I.seeFormValue("6")
  })

  test("should reformat when the locale changes", async ({ controls }) => {
    await I.fillInput("1.5")
    await I.blurInput()
    await controls.select("locale", "de-DE")
    await I.seeInputValue("1,5")
    await I.seeFormValue("1.5")
  })

  test("should read a percent as a fraction", async ({ controls }) => {
    await controls.select("formatOptions.style", "percent")
    await controls.num("max", "1")
    await I.fillInput("50%")
    await I.blurInput()
    await I.seeInputValue("50%")
    await I.seeFormValue("0.5")
  })

  test("should not accept a decimal point when no fraction digits are allowed", async ({ controls }) => {
    await controls.num("formatOptions.maximumFractionDigits", "0")
    await I.focusInput()
    await I.type("4.6")
    await I.seeInputValue("46")
  })
})
