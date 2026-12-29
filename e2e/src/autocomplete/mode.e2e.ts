import { AutocompleteModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AutocompleteModel

test.describe("autocomplete / mode", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("[list] filters without completing or changing the text", async () => {
    await I.seeInputMode("list")

    await I.focusInput()
    await I.type("ca")
    await I.dontSeeItem("Zambia")
    await I.dontSeeHighlightedItem()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Canada")
    await I.seeInputValue("ca")
  })

  test("[none] shows every item and leaves the text alone", async ({ controls }) => {
    await controls.select("mode", "none")
    await I.seeInputMode("none")

    await I.focusInput()
    await I.type("ca")
    await I.seeItem("Zambia")

    await I.pressKey("ArrowDown")
    await I.seeInputValue("ca")
  })
})
