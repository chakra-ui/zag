import { AutocompleteModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"

const output = (page: Page) => page.getByTestId("output")
const clickSubmit = (page: Page) => page.getByRole("button", { name: "Submit" }).click()

async function seeSubmitted(page: Page, value: string | null) {
  const text = value == null ? "—" : JSON.stringify(value)
  await expect(output(page)).toContainText(`submitted: ${text}`)
}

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

test.describe("autocomplete", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("[keyboard] Escape closes and keeps the typed text", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.pressKey("ArrowDown")
    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeInputValue("ca")
    await seeValue(page, "ca")
  })

  test("[keyboard] Enter on a suggestion fills it in without submitting", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.dontSeeContent()
    await seeValue(page, "Canada")
    await seeSubmitted(page, null)
  })

  test("[keyboard] Enter with nothing highlighted submits the typed text", async ({ page }) => {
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
  })

  test("[submitOnSelect] clicking a suggestion submits the form", async ({ page, controls }) => {
    await controls.bool("submitOnSelect")
    await I.focusInput()
    await I.type("ca")
    await I.clickItem("Canada")
    await seeSubmitted(page, "Canada")
  })

  test("[keyboard] Tab closes the list and leaves in one press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.pressKey("Tab")
    await I.dontSeeContent()
    await I.dontSeeInputIsFocused()
  })

  test("[pointer] clicking a suggestion fills it in and keeps focus", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.clickItem("Canada")
    await seeValue(page, "Canada")
    await I.dontSeeContent()
    await I.seeInputIsFocused()
  })

  test("[pointer] the clear trigger empties the text and keeps focus", async () => {
    await I.focusInput()
    await I.type("ca")
    await I.clickClearTrigger()
    await I.seeInputValue("")
    await I.seeInputIsFocused()
  })

  test("[keyboard] typing in the middle keeps the caret in place", async ({ controls, ui }) => {
    await controls.select("mode", "both")
    await I.focusInput()
    await I.type("xyz")
    await I.pressKey("Home")
    await I.pressKey("ArrowRight")
    await I.type("a")
    await I.seeInputValue("xayz")
    await ui.seeCaretAt(2)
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

  test("[required] blocks submitting an empty field", async ({ page, controls }) => {
    await controls.bool("required")
    await clickSubmit(page)
    await seeSubmitted(page, null)

    await I.focusInput()
    await I.type("ca")
    await clickSubmit(page)
    await seeSubmitted(page, "ca")
  })
})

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

  test("the value changes once the composition ends", async ({ page }) => {
    await I.focusInput()
    await I.setComposition("ca")
    await I.seeContent()
    await seeValue(page, "")

    await I.commitComposition("ca")

    await I.seeInputValue("ca")
    await seeValue(page, "ca")
  })

  test("picking a suggestion replaces the composed text", async ({ page }) => {
    await I.focusInput()
    await I.setComposition("ca")
    await I.clickItem("Canada")

    await I.seeInputValue("Canada")
    await seeValue(page, "Canada")
  })
})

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
