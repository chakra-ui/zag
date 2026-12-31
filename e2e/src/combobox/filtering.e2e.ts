import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / filtering", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("typing opens the list, and Enter chooses the first match", async () => {
    await I.focusInput()
    await I.type("c")
    await I.seeContent()
    await I.seeInputIsFocused()

    await I.type("an")
    await I.seeItemIsHighlighted("Canada")
    await I.seeInputIsFocused()

    await I.pressKey("Enter")
    await I.seeInputValue("Canada")
    await I.dontSeeContent()
  })

  test("the list follows the text as it gets longer and shorter", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.seeItems(["Malawi", "Malaysia", "Maldives", "Mali", "Malta"])

    await I.type("a")
    await I.seeItems(["Malawi", "Malaysia"])

    await I.pressKey("Backspace")
    await I.seeItems(["Malawi", "Malaysia", "Maldives", "Mali", "Malta"])
  })

  test("pasting text opens the list and filters it", async () => {
    await I.focusInput()
    await I.paste("mala")

    await I.seeContent()
    await I.seeItems(["Malawi", "Malaysia"])
    await I.seeItemIsHighlighted("Malawi")
  })

  test("text that matches nothing shows the empty message, until it matches again", async ({ ui }) => {
    await I.focusInput()
    await I.type("mali")
    await I.seeItems(["Mali"])

    await I.type("x")
    await ui.see("No results found")

    await I.pressKey("Backspace")
    await I.seeItems(["Mali"])
    await ui.dontSee("No results found")
  })

  test("typing scrolls the list back to the top", async () => {
    await I.clickTrigger()
    await I.pressKey("End")
    await I.seeItemIsInView("Tunisia")

    await I.type("a")
    await I.seeItemIsInView("Zambia")
  })

  test("typing inside the chosen label keeps the caret where it is", async ({ ui }) => {
    await I.focusInput()
    await I.type("mali")
    await I.pressKey("Enter")
    await I.seeInputValue("Mali")

    await ui.moveCaretTo(2)
    await I.type("x")
    await I.seeInputValue("Maxli")
    await ui.seeCaretAt(3)
  })

  test("editing the chosen label filters by the new text", async () => {
    await I.focusInput()
    await I.type("mali")
    await I.pressKey("Enter")
    await I.seeInputValue("Mali")

    await I.pressKey("Backspace")
    await I.seeItems(["Malawi", "Malaysia", "Maldives", "Mali", "Malta"])
    await I.seeItemIsChecked("Mali")
  })
})
