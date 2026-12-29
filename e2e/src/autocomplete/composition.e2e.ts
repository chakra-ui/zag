import { AutocompleteModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AutocompleteModel

test.describe("autocomplete / composition", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("the first composed character stays when it opens the list", async ({ page, ui }) => {
    await I.focusInput()
    await I.setComposition("c")
    await I.seeContent()
    await ui.seeKeepsValue(page.locator("[data-autocomplete-input]"), "c")
  })

  test("the value changes once the composition ends", async () => {
    await I.focusInput()
    await I.setComposition("ca")
    await I.seeContent()
    // Not filtered yet
    await I.seeItem("Zambia")

    await I.commitComposition("ca")
    await I.seeInputValue("ca")
    await I.dontSeeItem("Zambia")
  })

  test("picking a suggestion replaces the composed text", async () => {
    await I.focusInput()
    await I.setComposition("ca")

    await I.clickItem("Canada")
    await I.seeInputValue("Canada")
  })
})
