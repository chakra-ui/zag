import { test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"
import { allowNegatives } from "./_utils"

let I: NumberInputModel

test.describe("number input / backspace and delete behavior", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

  test("deleting decimal point", async ({ controls, ui }) => {
    await I.focusInput()
    await controls.num("max", "1000")

    // Type number with decimal
    await I.focusInput()
    await I.type("123.45")
    await I.seeInputValue("123.45")

    // Move cursor to decimal point and delete it
    await ui.moveCaretTo(3) // Position before decimal point
    await I.pressKey("Delete") // Delete the decimal point
    await I.seeInputValue("12345")
  })

  test("deleting negative sign", async ({ page, controls, ui }) => {
    await allowNegatives(page, controls)
    await I.focusInput()
    await controls.num("max", "1000")

    // Type negative number
    await I.focusInput()
    await I.type("-123.45")
    await I.seeInputValue("-123.45")

    // Move cursor to beginning and delete negative sign
    await ui.moveCaretTo(0)
    await I.pressKey("Delete")
    await I.seeInputValue("123.45")
  })

  test("backspacing through decimal point", async ({ controls, ui }) => {
    await I.focusInput()
    await controls.num("max", "1000")

    // Type number with decimal
    await I.focusInput()
    await I.type("123.45")
    await I.seeInputValue("123.45")

    // Move cursor after decimal point and backspace
    await ui.moveCaretTo(4) // Position after decimal point
    await I.pressKey("Backspace") // Delete the decimal point
    await I.seeInputValue("12345")
  })

  test("backspacing negative sign", async ({ page, controls, ui }) => {
    await allowNegatives(page, controls)
    await I.focusInput()
    await controls.num("max", "1000")

    // Type negative number
    await I.focusInput()
    await I.type("-123")
    await I.seeInputValue("-123")

    // Move cursor after negative sign and backspace
    await ui.moveCaretTo(1) // Position after negative sign
    await I.pressKey("Backspace")
    await I.seeInputValue("123")
  })

  test("deleting digits around decimal", async ({ controls, ui }) => {
    await I.focusInput()
    await controls.num("max", "1000")

    // Type number with decimal
    await I.focusInput()
    await I.type("123.45")
    await I.seeInputValue("123.45")

    // Delete digit before decimal point
    await ui.moveCaretTo(2) // Position before '3'
    await I.pressKey("Delete")
    await I.seeInputValue("12.45")

    // Delete digit after decimal point
    await ui.moveCaretTo(3) // Position before '4'
    await I.pressKey("Delete")
    await I.seeInputValue("12.5")
  })

  test("backspace on leading zero", async ({ controls }) => {
    await I.focusInput()
    await controls.num("max", "1000")

    // Type number with leading zeros
    await I.focusInput()
    await I.type("007")
    await I.seeInputValue("007")

    // Backspace from end
    await I.pressKey("Backspace")
    await I.seeInputValue("00")

    await I.pressKey("Backspace")
    await I.seeInputValue("0")

    await I.pressKey("Backspace")
    await I.seeInputValue("")
  })
})
