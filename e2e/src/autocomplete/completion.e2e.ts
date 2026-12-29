import { AutocompleteModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AutocompleteModel

test.describe("autocomplete / inline completion", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("[both] completes the typed text with the first match", async ({ controls }) => {
    await controls.select("mode", "both")
    await I.seeInputMode("both")

    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.seeInputSelection({ start: 2, end: 6 })
    await I.seeItemIsHighlighted("Canada")

    // Matches "ca" but not "canada": the list is filtered by the typed text
    await I.seeItem("Antarctica")
    await I.dontSeeItem("Zambia")

    await I.type("n")
    await I.seeInputValue("canada")
    await I.seeInputSelection({ start: 3, end: 6 })
  })

  test("[inline] completes the typed text and shows every item", async ({ controls }) => {
    await controls.select("mode", "inline")
    await I.seeInputMode("inline")

    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.seeInputSelection({ start: 2, end: 6 })
    await I.seeItem("Zambia")

    await I.pressKey("ArrowDown")
    await I.seeInputShowsHighlightedItem()
  })

  test("[both] keeps the typed casing", async ({ controls }) => {
    await controls.select("mode", "both")

    await I.focusInput()
    await I.type("cA")
    await I.seeInputValue("cAnada")
  })

  test("[both] Backspace and Delete remove only the completion", async ({ controls }) => {
    await controls.select("mode", "both")

    await I.focusInput()
    await I.type("can")
    await I.seeInputValue("canada")

    await I.pressKey("Backspace")
    await I.seeInputValue("can")
    await I.dontSeeHighlightedItem()

    await I.type("a")
    await I.seeInputValue("canada")

    await I.pressKey("Delete")
    await I.seeInputValue("cana")

    await I.pressKey("Backspace")
    await I.seeInputValue("can")
  })

  test("[both] End, ArrowRight and Enter accept the completion", async ({ controls }) => {
    await controls.select("mode", "both")

    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")

    await I.pressKey("End")
    await I.seeInputValue("Canada")

    await I.clickClearTrigger()
    await I.type("ca")
    await I.seeInputValue("canada")

    await I.pressKey("ArrowRight")
    await I.seeInputValue("Canada")

    await I.clickClearTrigger()
    await I.type("ca")
    await I.seeInputValue("canada")

    await I.pressKey("Enter")
    await I.seeInputValue("Canada")
    await I.dontSeeContent()
  })

  test("[both] Escape restores the typed text", async ({ controls }) => {
    await controls.select("mode", "both")

    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")

    await I.pressKey("Escape")
    await I.seeInputValue("ca")
  })

  test("[both] leaving the field keeps the completion", async ({ controls }) => {
    await controls.select("mode", "both")

    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")

    await I.pressKey("Tab")
    await I.dontSeeContent()
    await I.seeInputValue("Canada")

    await I.clickClearTrigger()
    await I.seeInputIsFocused()

    await I.type("ca")
    await I.seeInputValue("canada")

    await I.clickOutside()
    await I.dontSeeContent()
    await I.seeInputValue("Canada")
  })

  test("[both] arrow keys show the highlighted item in the input", async ({ controls }) => {
    await controls.select("mode", "both")

    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")

    await I.pressKey("ArrowDown")
    await I.seeInputShowsHighlightedItem()
    // Still filtered by the typed text
    await I.seeItem("Canada")
  })

  test("[both] hovering a suggestion keeps the completion", async ({ page, controls }) => {
    await controls.select("mode", "both")

    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")

    await page.getByRole("option", { name: "Antarctica" }).hover()
    await I.seeItemIsHighlighted("Antarctica")
    await I.seeInputValue("canada")
  })
})
