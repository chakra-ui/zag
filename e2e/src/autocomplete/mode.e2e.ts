import { AutocompleteModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const output = (page: Page) => page.getByTestId("output")

async function seeValue(page: Page, value: string) {
  await expect(output(page)).toContainText(`value: ${JSON.stringify(value)}`)
}

let I: AutocompleteModel

test.describe("autocomplete / mode", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("[list] filters and leaves the text alone", async () => {
    await I.seeInputMode("list")
    await I.focusInput()
    await I.type("ca")
    await I.dontSeeItem("Zambia")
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

  test("[both] completes the typed text with the first match", async ({ page, controls }) => {
    await controls.select("mode", "both")
    await I.seeInputMode("both")
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.seeInputSelection(2, 6)
    await I.seeItemIsHighlighted("Canada")
    await seeValue(page, "ca")
    await I.dontSeeItem("Zambia")
  })

  test("[inline] completes the typed text and shows every item", async ({ controls }) => {
    await controls.select("mode", "inline")
    await I.seeInputMode("inline")
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.seeInputSelection(2, 6)
    await I.seeItem("Zambia")
  })

  test("[both] typing replaces the completion and completes again", async ({ controls }) => {
    await controls.select("mode", "both")
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.type("n")
    await I.seeInputValue("canada")
    await I.seeInputSelection(3, 6)
  })

  test("[both] keeps the typed casing", async ({ controls }) => {
    await controls.select("mode", "both")
    await I.focusInput()
    await I.type("cA")
    await I.seeInputValue("cAnada")
  })

  test("[both] backspace removes the completion, then deletes the text", async ({ controls }) => {
    await controls.select("mode", "both")
    await I.focusInput()
    await I.type("can")
    await I.seeInputValue("canada")
    await I.pressKey("Backspace")
    await I.seeInputValue("can")
    await I.dontSeeHighlightedItem()
    await I.pressKey("Backspace")
    await I.seeInputValue("ca")
  })

  test("[both] delete removes the completion", async ({ controls }) => {
    await controls.select("mode", "both")
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.pressKey("Delete")
    await I.seeInputValue("ca")
  })

  test("[both] end accepts the completion", async ({ page, controls }) => {
    await controls.select("mode", "both")
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.pressKey("End")
    await I.seeInputValue("Canada")
    await seeValue(page, "Canada")
  })

  test("[both] arrow right accepts the completion", async ({ page, controls }) => {
    await controls.select("mode", "both")
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.pressKey("ArrowRight")
    await seeValue(page, "Canada")
  })

  test("[both] enter chooses the completion", async ({ page, controls }) => {
    await controls.select("mode", "both")
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.pressKey("Enter")
    await I.seeInputValue("Canada")
    await seeValue(page, "Canada")
  })

  test("[both] escape restores the typed text", async ({ page, controls }) => {
    await controls.select("mode", "both")
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.pressKey("Escape")
    await I.seeInputValue("ca")
    await seeValue(page, "ca")
  })

  test("[both] clicking outside keeps the completion", async ({ page, controls }) => {
    await controls.select("mode", "both")
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.clickOutside()
    await seeValue(page, "Canada")
  })

  test("[both] arrow keys show the highlighted item in the input", async ({ page, controls }) => {
    await controls.select("mode", "both")
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.pressKey("ArrowDown")
    await I.seeInputShowsHighlightedItem()
    await seeValue(page, "ca")
  })

  test("[inline] arrow keys show the highlighted item in the input", async ({ controls }) => {
    await controls.select("mode", "inline")
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("canada")
    await I.pressKey("ArrowDown")
    await I.seeInputShowsHighlightedItem()
  })

  test("[list] typing does not complete", async () => {
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("ca")
    await I.dontSeeHighlightedItem()
  })
})
