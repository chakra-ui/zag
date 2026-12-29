import { AutocompleteModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { seeSubmitted } from "./_utils"

let I: AutocompleteModel

test.describe("autocomplete / auto highlight", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("the first match is highlighted while typing, not on open", async ({ controls }) => {
    await controls.bool("autoHighlight")

    await I.clickTrigger()
    await I.seeContent()
    await I.dontSeeHighlightedItem()

    await I.type("ca")
    await I.seeItemIsHighlighted("Canada")
    await I.seeInputValue("ca")

    await I.pressKey("Enter")
    await I.seeInputValue("Canada")
  })

  test("emptying the text drops the highlight, so Enter submits an empty field", async ({ page, controls }) => {
    await controls.bool("autoHighlight")

    await I.focusInput()
    await I.type("c")
    await I.seeItemIsHighlighted("Canada")

    await I.pressKey("Backspace")
    await I.seeInputValue("")
    await I.dontSeeHighlightedItem()

    await I.pressKey("Enter")
    await seeSubmitted(page, "")
  })

  test("typing scrolls the list back to the top", async ({ page, controls }) => {
    await controls.select("mode", "none")
    await controls.bool("autoHighlight")

    await I.focusInput()
    await I.type("c")
    await I.seeItemIsHighlighted("Zambia")

    await page.getByRole("option", { name: "Tunisia" }).scrollIntoViewIfNeeded()
    await I.seeItemIsInView("Tunisia")

    await I.type("a")
    await I.seeItemIsInView("Zambia")
  })
})
