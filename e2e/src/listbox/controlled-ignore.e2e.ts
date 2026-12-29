import { ListboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ListboxModel

test.describe("listbox / controlled ignore", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/controlled-ignore")
  })

  test("[composition] controlled-ignore should keep selectedItems aligned with controlled value", async ({ page }) => {
    await I.clickItem("Vue")

    const selectedItems = page.getByTestId("selected-items")
    await expect(selectedItems).toContainText("React")
    await expect(selectedItems).not.toContainText("Vue")
  })
})
