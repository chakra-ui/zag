import { ListboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ListboxModel

test.describe("listbox / select all", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/select-all")
  })

  test("select all and clear", async ({ page }) => {
    await page.getByRole("button", { name: "Select all" }).click()
    await expect(page.getByTestId("value-text")).toHaveText("6 of 6 selected")
    await page.getByRole("button", { name: "Clear" }).click()
    await expect(page.getByTestId("value-text")).toHaveText("0 of 6 selected")
    await I.seeValue([])
  })
})
