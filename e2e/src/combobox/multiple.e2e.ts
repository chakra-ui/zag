import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / multiple", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/multiple")
  })

  test("should toggle the same item", async ({ page }) => {
    await I.focusInput()
    await I.type("mal")
    await I.seeContent()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malawi")
    await I.pressKey("Enter")

    await expect(page.getByTestId("value-text")).toContainText("Malawi")

    await I.pressKey("Enter")
    await expect(page.getByTestId("value-text")).toHaveText("")
  })

  test("deselecting with Enter keeps the highlight, and ArrowDown continues from it", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeItemIsChecked("Malawi")

    await I.pressKey("Enter")
    await I.dontSeeItemIsChecked("Malawi")
    await I.seeItemIsHighlighted("Malawi")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malaysia")
  })

  test("[removeSelected=true] should not toggle the same item", async ({ page, controls }) => {
    await controls.bool("removeSelected", true)

    await I.focusInput()
    await I.type("mal")
    await I.seeContent()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malawi")
    await I.pressKey("Enter")

    await expect(page.getByTestId("value-text")).toContainText("Malawi")

    await I.pressKey("Enter")
    await expect(page.getByTestId("value-text")).toContainText("Malawi")
  })

  test("should expose the selected state of every option", async () => {
    await I.clickTrigger()
    await I.seeContent()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")
    await I.pressKey("Enter")

    await I.seeItemIsSelected("Zambia")
    await I.dontSeeItemIsSelected("Benin")
  })

  test("submits a value per chosen item", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")

    await I.seeFormValue(["ZA", "BN"])
  })

  test("the list stays open while choosing several items with the pointer", async () => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await I.clickItem("Canada")

    await I.seeContent()
    await I.seeItemIsSelected("Zambia")
    await I.seeItemIsSelected("Canada")
    await I.seeFormValue(["ZA", "CA"])
  })

  test("reopening highlights the first chosen item", async () => {
    await I.clickTrigger()
    await I.clickItem("Canada")
    await I.clickItem("Japan")
    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeItemIsHighlighted("Canada")
  })

  test("the clear button removes every value", async () => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await I.clickItem("Canada")
    await I.seeFormValue(["ZA", "CA"])

    await I.clickClearTrigger()
    await I.seeFormValue([])
  })

  test("clicking outside drops the typed text and keeps the values", async () => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await I.type("mal")
    await I.seeInputValue("mal")

    await I.clickOutside()
    await I.dontSeeContent()
    await I.seeInputValue("")
    await I.seeFormValue(["ZA"])
  })
})
