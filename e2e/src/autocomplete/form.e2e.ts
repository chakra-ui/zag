import { AutocompleteModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { seeSubmitted } from "./_utils"

let I: AutocompleteModel

test.describe("autocomplete / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("Enter with nothing highlighted submits the typed text", async ({ page }) => {
    await I.focusInput()
    await I.type("zz")

    await I.pressKey("Enter")
    await seeSubmitted(page, "zz")
  })

  test("[submitOnSelect] choosing a suggestion submits the form", async ({ page, controls }) => {
    await controls.bool("submitOnSelect")

    await I.focusInput()
    await I.type("ca")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await seeSubmitted(page, "Canada")

    await I.clickClearTrigger()
    await I.type("ang")
    await I.clickItem("Angola")
    await seeSubmitted(page, "Angola")
  })

  test("[required] blocks submitting an empty field", async ({ page, controls, ui }) => {
    await controls.bool("required")

    await ui.clickButton("Submit")
    await seeSubmitted(page, null)

    await I.focusInput()
    await I.type("ca")

    await ui.clickButton("Submit")
    await seeSubmitted(page, "ca")
  })

  test("a reset clears the typed text", async () => {
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("ca")

    await I.resetForm()
    await I.seeInputValue("")

    // Every suggestion is back, so the value was reset too
    await I.seeItem("Zambia")
  })

  test("a reset clears text still being composed", async () => {
    await I.focusInput()
    await I.setComposition("ca")

    await I.resetForm()
    await I.seeInputValue("")
  })

  test("Enter fills in the suggestion, and a second Enter submits it", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Canada")

    await I.pressKey("Enter")
    await I.dontSeeContent()
    await I.seeInputValue("Canada")
    await seeSubmitted(page, null)

    await I.pressKey("Enter")
    await seeSubmitted(page, "Canada")
  })
})
