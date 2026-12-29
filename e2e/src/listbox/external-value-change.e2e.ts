import { ListboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ListboxModel

test.describe("listbox / external value change", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/external-value-change")
  })

  test("[composition] external value change should keep item selection in sync", async ({ page }) => {
    await page.getByTestId("filter-vue-button").click()
    await page.getByTestId("set-solid-button").click()

    await expect(page.getByTestId("selected-items")).toContainText("Solid")
    await I.seeItemIsSelected("Solid")
  })
})
