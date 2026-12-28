import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / controlled format", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/controlled-format")
  })

  test("removes rejected characters and keeps the caret", async ({ page, ui }) => {
    I = new ComboboxModel({ page, label: "Digits" })
    await I.clickInput()
    await I.typeInInput("12x34")
    await I.seeInputValue("1234")

    await ui.moveCaretTo(2)
    await I.typeInInput("y")
    await I.seeInputValue("1234")
    await ui.seeCaretAt(2)
  })

  test("filters pasted text and places the caret after it", async ({ page, ui, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    I = new ComboboxModel({ page, label: "Digits" })
    await I.clickInput()
    await I.typeInInput("1234")
    await I.seeInputValue("1234")
    await ui.moveCaretTo(2)
    await page.evaluate(() => navigator.clipboard.writeText("5z6"))
    await I.pressKey("ControlOrMeta+v")
    await I.seeInputValue("125634")
    await ui.seeCaretAt(4)
  })

  test("keeps the caret when an edit is transformed", async ({ page, ui }) => {
    I = new ComboboxModel({ page, label: "Uppercase" })
    await I.clickInput()
    await I.typeInInput("abc")
    await I.seeInputValue("ABC")

    await ui.moveCaretTo(2)
    await I.typeInInput("q")
    await I.seeInputValue("ABQC")
    await ui.seeCaretAt(3)
  })

  test("commits a composition once it ends", async ({ page, ui }) => {
    I = new ComboboxModel({ page, label: "Uppercase" })
    await I.clickInput()
    await I.setComposition("a")
    await I.setComposition("ab")
    await I.seeContent()
    await I.seeInputValue("ab")

    await I.commitComposition("ab")
    await I.seeInputValue("AB")
    await ui.seeCaretAt(2)
  })
})
