import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("should have no accessibility violations when closed", async () => {
    await I.checkAccessibility()
  })

  test("clicking the trigger opens the list and focuses the input", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeInputIsFocused()
  })

  test("clicking the trigger again closes the list", async () => {
    await I.clickTrigger()
    await I.seeContent()

    await I.clickTrigger()
    await I.dontSeeContent()
  })

  test("Escape closes the list", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeInputIsFocused()

    await I.pressKey("Escape")
    await I.dontSeeContent()
  })

  test("clicking the label focuses the input without opening", async () => {
    await I.clickLabel()
    await I.seeInputIsFocused()
    await I.dontSeeContent()
  })

  test("clicking an item chooses it and closes the list", async () => {
    await I.clickTrigger()

    await I.hoverItem("Zambia")
    await I.seeItemIsHighlighted("Zambia")

    await I.clickItem("Zambia")
    await I.seeInputValue("Zambia")
    await I.dontSeeContent()
  })

  test("choosing another item replaces the first", async () => {
    await I.clickTrigger()

    await I.clickItem("Zambia")
    await I.seeInputValue("Zambia")

    await I.clickTrigger()
    await I.clickItem("Canada")

    await I.seeInputValue("Canada")
  })

  test("reopening scrolls the chosen item into view", async () => {
    await I.clickTrigger()
    await I.clickItem("Malta")
    await I.clickTrigger()
    await I.seeItemIsHighlighted("Malta")
    await I.seeItemIsInView("Malta")
  })

  test("reopening after a choice shows every item with the choice highlighted", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.clickTrigger()
    await I.seeItem("Zambia")
    await I.seeItemIsHighlighted("Malawi")
  })

  test("the clear button empties the text and the value", async () => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await I.clickTrigger()
    await I.clickClearTrigger()
    await I.seeInputValue("")
    await I.dontSeeItemIsChecked("Zambia")
  })

  test("should have no accessibility violations when open", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.checkAccessibility()

    await I.type("mal")
    await I.seeItemIsHighlighted("Malawi")
    await I.checkAccessibility()
  })

  test("should have no accessibility violations when nothing matches", async () => {
    await I.focusInput()
    await I.type("zzz")
    await I.dontSeeItem("Zambia")

    await I.checkAccessibility()
  })

  test("the input, its button and the list are named", async ({ page }) => {
    await expect(page.getByRole("combobox", { name: "Select country", expanded: false })).toBeVisible()

    await page.getByRole("button", { name: "Toggle suggestions" }).click()
    await expect(page.getByRole("combobox", { name: "Select country", expanded: true })).toBeVisible()
    await expect(page.getByRole("listbox", { name: "Select country" })).toBeVisible()
  })

  test("right-clicking an item doesn't choose it", async () => {
    await I.clickTrigger()
    await I.rightClickItem("Zambia")

    await I.seeContent()
    await I.seeInputValue("")
  })

  test("choosing the chosen item again keeps it and closes the list", async ({ ui }) => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await I.seeInputValue("Zambia")

    await I.clickTrigger()
    await I.clickItem("Zambia")

    await I.dontSeeContent()
    await I.seeInputValue("Zambia")
    await ui.see("selectedItems: Zambia")
  })

  test("setting the value from outside shows its label and checks its item", async ({ ui }) => {
    await ui.clickButton("Set to Togo")
    await I.seeInputValue("Togo")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeItemIsChecked("Togo")

    await ui.clickButton("Clear Value")
    await I.seeInputValue("")
  })

  test("moving focus elsewhere from code closes the list", async ({ page }) => {
    await I.clickTrigger()
    await I.seeInputIsFocused()

    await page.getByRole("button", { name: "Set to Togo" }).focus()
    await I.dontSeeContent()
    await I.dontSeeInputIsFocused()
  })
})
