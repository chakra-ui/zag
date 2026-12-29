import { type Page, test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"
import { input } from "./_utils"

let I: NumberInputModel

function selectInputText(page: Page) {
  return input(page).selectText()
}

test.describe("number input / selection and typing replacement", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

  test("full selection and replacement", async ({ page, controls }) => {
    await I.focusInput()
    await controls.num("max", "1000")

    // Type initial value
    await I.focusInput()
    await I.type("123.45")
    await I.seeInputValue("123.45")

    // Select all and replace
    await selectInputText(page)
    await I.type("999")
    await I.seeInputValue("999")
  })

  test("full selection replacement with decimal", async ({ page, controls }) => {
    await I.focusInput()
    await controls.num("max", "1000")

    // Start with empty input, select all (which is nothing), then type
    await selectInputText(page)
    await I.focusInput()
    await I.type("50.25")
    await I.seeInputValue("50.25")

    // Select all again and replace with different number
    await selectInputText(page)
    await I.type("123.45")
    await I.seeInputValue("123.45")
  })

  test("partial text selection and replacement", async ({ controls, ui }) => {
    await I.focusInput()
    await controls.num("max", "1000")

    // Type initial value
    await I.focusInput()
    await I.type("100.25")
    await I.seeInputValue("100.25")

    // Select partial text and replace
    await ui.selectPartialText("100")
    await ui.seeSelectedText("100")
    await I.focusInput()
    await I.type("200")
    await I.seeInputValue("200.25")
  })

  test("filter invalid characters during selection replacement", async ({ controls, ui }) => {
    await I.focusInput()
    await controls.num("max", "1000")

    // Type initial value
    await I.focusInput()
    await I.type("123.45")
    await I.seeInputValue("123.45")

    // Select partial text and replace with mixed valid/invalid chars
    await ui.selectPartialText("123")
    await ui.seeSelectedText("123")
    await I.focusInput()
    await I.type("abc456def")
    await I.seeInputValue("456.45")
  })

  test("decimal portion selection and replacement", async ({ controls, ui }) => {
    await I.focusInput()
    await controls.num("max", "1000")

    // Type initial value
    await I.focusInput()
    await I.type("100.25")
    await I.seeInputValue("100.25")

    // Select decimal portion and replace
    await ui.selectPartialText("25")
    await ui.seeSelectedText("25")
    await I.focusInput()
    await I.type("75")
    await I.seeInputValue("100.75")
  })
})
