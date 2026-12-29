import { AutocompleteModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: AutocompleteModel

test.describe("autocomplete / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("has no accessibility violations, closed or open", async () => {
    await I.checkAccessibility()

    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")
    await I.checkAccessibility()
  })

  test("text that matches nothing stays, with the empty message", async ({ page }) => {
    await I.focusInput()
    await I.type("zzz")
    await expect(page.getByText("No countries match")).toBeVisible()
    await I.seeInputValue("zzz")
    await I.checkAccessibility()
  })

  test("clicking a suggestion fills it in and keeps focus", async () => {
    await I.focusInput()
    await I.type("ca")

    await I.clickItem("Canada")
    await I.seeInputValue("Canada")
    await I.dontSeeContent()
    await I.seeInputIsFocused()
  })

  test("the clear trigger empties the text and keeps focus", async () => {
    await I.focusInput()
    await I.type("ca")

    await I.clickClearTrigger()
    await I.seeInputValue("")
    await I.seeInputIsFocused()
  })

  test("the field and the list are named by the label", async ({ page }) => {
    await I.clickTrigger()
    await expect(page.getByRole("combobox", { name: "Country" })).toBeVisible()
    await expect(page.getByRole("listbox", { name: "Country" })).toBeVisible()
  })

  test("the trigger opens and closes the list", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeInputIsFocused()

    await I.clickTrigger()
    await I.dontSeeContent()
  })

  test("clicking outside closes and keeps the typed text", async () => {
    await I.focusInput()
    await I.type("ca")
    await I.seeContent()

    await I.clickOutside()
    await I.dontSeeContent()
    await I.seeInputValue("ca")
  })

  test("[openOnClick] clicking the input opens the list", async ({ page, controls }) => {
    await controls.bool("openOnClick")

    await page.getByRole("combobox", { name: "Country" }).click()
    await I.seeContent()
  })
})
