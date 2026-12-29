import { AutocompleteModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AutocompleteModel

test.describe("autocomplete / disabled and read-only", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("[readOnly] does not complete or change the text", async ({ controls }) => {
    await controls.select("mode", "both")
    await controls.bool("readOnly")
    await I.seeInputMode("none")

    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("")
  })

  test("[disabled] does not open or take input", async ({ controls }) => {
    await controls.bool("disabled")
    await I.seeInputIsDisabled()

    await I.clickTrigger({ force: true })
    await I.dontSeeContent()
  })

  test("[readOnly] a suggestion can't be chosen when the list was already open", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.seeContent()

    // A real click would close the list
    await page.getByRole("checkbox", { name: "readOnly" }).dispatchEvent("click")
    await I.seeInputMode("none")

    await I.clickItem("Canada")
    await I.seeInputValue("ca")
  })
})
