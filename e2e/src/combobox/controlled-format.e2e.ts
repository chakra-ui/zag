import { ComboboxModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

/** Updates the pending IME composition text */
async function compose(page: Page, text: string) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Input.imeSetComposition", { text, selectionStart: text.length, selectionEnd: text.length })
}

async function commitComposition(page: Page, text: string) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Input.insertText", { text })
}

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
    await compose(page, "a")
    await compose(page, "ab")
    await I.seeContent()
    await I.seeInputValue("ab")

    await commitComposition(page, "ab")
    await I.seeInputValue("AB")
    await ui.seeCaretAt(2)
  })
})
