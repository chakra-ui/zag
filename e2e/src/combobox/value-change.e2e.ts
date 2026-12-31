import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / value change", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("onValueChange reports the chosen item", async ({ ui }) => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await ui.see("selectedItems: Zambia")
  })

  test("onValueChange reports no items after clearing", async ({ ui }) => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await ui.see("selectedItems: Zambia")

    await I.clickTrigger()
    await I.clickClearTrigger()
    await ui.see("selectedItems: N/A")
  })

  test("onValueChange reports only the latest item", async ({ page, ui }) => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await ui.see("selectedItems: Zambia")

    await I.clickTrigger()
    await I.clickItem("Canada")
    await ui.see("selectedItems: Canada")
    await expect(page.getByTestId("on-value-change-items")).not.toContainText("Zambia")
  })
})
