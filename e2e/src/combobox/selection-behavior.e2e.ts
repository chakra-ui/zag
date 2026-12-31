import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / selection behavior", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("[selection=replace] should show the chosen label", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")
  })

  test("[selection=clear] should clear input value", async ({ controls }) => {
    await controls.select("selectionBehavior", "clear")
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("")
  })

  test("[selection=preserve] should keep the typed text after choosing", async ({ controls }) => {
    await controls.select("selectionBehavior", "preserve")
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("mal")

    await I.clickOutside()
    await I.seeInputValue("mal")

    await I.clickTrigger()
    await I.seeItemIsChecked("Malawi")
  })

  test("[selection=preserve][multiple] should keep the text to choose several matches", async ({ controls }) => {
    await controls.bool("multiple")
    await controls.select("selectionBehavior", "preserve")
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")

    await I.seeInputValue("mal")
    await I.seeItemIsChecked("Malawi")
    await I.seeItemIsChecked("Malaysia")
  })

  test("[selection=clear][multiple] should clear the text after each choice", async ({ controls }) => {
    await controls.bool("multiple")
    await controls.select("selectionBehavior", "clear")
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("")
  })
})
