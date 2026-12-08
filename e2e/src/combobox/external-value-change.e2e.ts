import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / external value change", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/external-value-change")
  })

  test("should keep item selection in sync", async ({ ui }) => {
    await I.clickInput()
    await I.typeInInput("vu")
    await I.seeContent()

    await I.pressKey("Escape")
    await ui.clickButton("Set to Solid")
    await I.seeInputValue("Solid")
    await I.clickTrigger()
    await I.seeItemIsChecked("Solid")
  })
})
