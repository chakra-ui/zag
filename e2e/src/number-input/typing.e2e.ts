import { type Page, test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"
import { input, allowNegatives } from "./_utils"

let I: NumberInputModel

function selectInputText(page: Page) {
  return input(page).selectText()
}

async function insertText(page: Page, text: string) {
  await I.focusInput()
  await page.keyboard.insertText(text)
}

test.describe("number input / typing", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

  test("should keep a partial number while typing", async () => {
    await I.fillInput("1.")
    await I.seeInputValue("1.")
    await I.seeFormValue("1")
    await I.type("50")
    await I.seeInputValue("1.50")
    await I.seeFormValue("1.5")
    await I.blurInput()
    await I.seeInputValue("1.5")
  })

  test("should keep the last number while only a minus is typed", async ({ page, controls }) => {
    await allowNegatives(page, controls)
    await I.fillInput("5")
    await selectInputText(page)
    await insertText(page, "-")
    await I.seeInputValue("-")
    await I.seeFormValue("5")
    await I.blurInput()
    await I.seeInputValue("5")
  })

  test("should empty the value when the text is cleared", async () => {
    await I.fillInput("5")
    await I.fillInput("")
    await I.seeFormValue("")
  })

  test("should read Persian digits", async ({ page }) => {
    await I.fillInput("")
    await insertText(page, "۳۴")
    await I.seeFormValue("34")
  })

  test("should read full-width digits", async ({ page }) => {
    await I.fillInput("")
    await insertText(page, "１２")
    await I.seeFormValue("12")
  })

  test("should read a full-width decimal point and thousands separator", async ({ page }) => {
    await I.fillInput("")
    await insertText(page, "３．５")
    await I.seeFormValue("3.5")

    await I.fillInput("")
    await insertText(page, "１，２３４")
    await I.seeFormValue("1234")
  })

  test("should read a Unicode minus", async ({ page, controls }) => {
    await allowNegatives(page, controls)
    await I.fillInput("")
    await insertText(page, "−5")
    await I.seeFormValue("-5")
  })

  test("should not accept a minus when the min is 0 or more", async ({ page }) => {
    await I.fillInput("")
    await insertText(page, "-")
    await I.seeInputValue("")
  })

  test("should accept a minus when out-of-range values are allowed", async ({ page, controls }) => {
    await controls.bool("allowOutOfRange")
    await I.fillInput("")
    await insertText(page, "-5")
    await I.seeInputValue("-5")
  })

  test("should treat whitespace as empty", async () => {
    await I.fillInput("5")
    await I.fillInput("   ")
    await I.seeFormValue("")
  })

  test("should read a thousands separator", async ({ controls }) => {
    await controls.num("max", "10000")
    await I.fillInput("1,234")
    await I.seeFormValue("1234")
  })

  test("should read Arabic digits", async ({ page }) => {
    await I.fillInput("")
    await insertText(page, "٣٤")
    await I.seeFormValue("34")
  })

  test("should read a comma as the decimal point in German", async ({ controls }) => {
    await controls.select("locale", "de-DE")
    await I.fillInput("1,5")
    await I.seeFormValue("1.5")
    await I.blurInput()
    await I.seeInputValue("1,5")
  })

  test("should read a point as the decimal in French", async ({ controls }) => {
    await controls.select("locale", "fr-FR")
    await I.fillInput("")
    await I.type("1.5")
    await I.seeFormValue("1.5")
    await I.blurInput()
    await I.seeInputValue("1,5")
  })
})
