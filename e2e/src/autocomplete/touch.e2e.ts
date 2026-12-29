import { AutocompleteModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AutocompleteModel

test.describe("autocomplete / touch", () => {
  test.use({ hasTouch: true })

  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  async function tapToFill(label: string) {
    await I.clickTrigger({ interactionType: "touch" })
    await I.seeContent()
    await I.clickItem(label, { interactionType: "touch" })
    await I.dontSeeContent()
  }

  test("tapping the trigger opens the list without focusing the input", async () => {
    await I.clickTrigger({ interactionType: "touch" })
    await I.seeContent()
    await I.dontSeeInputIsFocused()
  })

  test("tapping a suggestion closes the list without focusing the input", async () => {
    await tapToFill("Canada")
    await I.seeInputValue("Canada")
    await I.dontSeeInputIsFocused()
  })

  test("tapping the clear trigger clears without focusing the input", async () => {
    await tapToFill("Canada")
    await I.clickClearTrigger({ interactionType: "touch" })
    await I.seeInputValue("")
    await I.dontSeeInputIsFocused()
  })

  test("tapping the clear trigger while typing keeps the input focused", async () => {
    await I.focusInput()
    await I.type("ca")
    await I.clickClearTrigger({ interactionType: "touch" })
    await I.seeInputValue("")
    await I.seeInputIsFocused()
  })
})
