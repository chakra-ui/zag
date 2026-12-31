import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / controlled input", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ locator: page.locator("main") })
    await page.goto("/combobox/controlled-input")
  })

  test("shows text set from outside, without opening", async ({ ui }) => {
    await ui.clickButton("Set input to")
    await I.seeInputValue("vue")
    await I.dontSeeContent()
  })

  test("typing filters, and a choice shows its label", async ({ ui }) => {
    await I.focusInput()
    await I.type("vu")
    await I.seeItems(["Vue"])

    await I.clickItem("Vue")
    await I.dontSeeContent()
    await I.seeInputValue("Vue")
    await ui.see("Value: vue")
  })

  test("fast typing in the middle keeps every key in place", async ({ ui }) => {
    await I.focusInput()
    await I.type("so")
    await ui.moveCaretTo(1)

    await I.type("abc")
    await I.seeInputValue("sabco")
    await ui.seeCaretAt(4)
  })

  test("emptying the text clears the value", async ({ ui }) => {
    await I.focusInput()
    await I.type("vu")
    await I.clickItem("Vue")
    await ui.see("Value: vue")

    await I.fillInput("")
    await ui.see("Value: —")
  })
})
