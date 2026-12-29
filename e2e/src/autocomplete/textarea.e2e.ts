import { AutocompleteModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AutocompleteModel

test.describe("autocomplete / textarea", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/textarea")
  })

  test("typing @ suggests, and choosing replaces only the mention", async () => {
    await I.focusInput()
    await I.type("hi ")
    await I.dontSeeContent()

    await I.type("@can")
    await I.seeItemIsHighlighted("Canada")
    await I.dontSeeItem("Zambia")

    await I.pressKey("Enter")
    await I.seeInputValue("hi Canada ")

    await I.type("x")
    await I.seeInputValue("hi Canada x")
  })
})
