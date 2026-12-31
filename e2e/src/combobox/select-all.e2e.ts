import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / select all", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/select-all")
  })

  test("should have no accessibility violations", async () => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await I.checkAccessibility()
  })

  test("chooses every item, then none", async () => {
    await I.clickTrigger()
    await I.clickItem("Select all")
    await I.seeItemIsSelected("Zambia")
    await I.seeItemIsSelected("Tunisia")
    await I.seeItemIsSelected("Unselect all")

    await I.clickItem("Unselect all")
    await I.dontSeeItemIsSelected("Zambia")
    await I.dontSeeItemIsSelected("Tunisia")
    await I.dontSeeItemIsSelected("Select all")
  })

  test("chooses only the items that match the text", async ({ ui }) => {
    await I.focusInput()
    await I.type("mala")
    await I.seeItem("Malaysia")
    await I.dontSeeItem("Zambia")

    await I.clickItem("Select all")
    await ui.see("value: MW, MY")
  })

  test("the keyboard reaches it before the first item", async ({ ui }) => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Select all")
    await I.seeHighlightedItemIsActiveDescendant()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("Home")
    await I.pressKey("Enter")
    await I.seeItemIsSelected("Tunisia")

    await I.pressKey("Enter")
    await ui.see("value: —")
  })

  test("is mixed while only some items are chosen", async ({ page }) => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await expect(page.getByRole("option", { name: "Select all" })).toHaveAttribute("aria-checked", "mixed")

    await I.clickItem("Select all")
    await I.seeItemIsSelected("Zambia")
    await I.seeItemIsSelected("Tunisia")
    await expect(page.getByRole("option", { name: "Unselect all" })).toHaveAttribute("aria-checked", "true")
  })
})
