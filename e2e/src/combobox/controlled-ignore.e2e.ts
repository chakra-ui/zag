import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / controlled ignore", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ locator: page.locator("main") })
    await page.goto("/combobox/controlled-ignore")
  })

  test("should keep selectedItems aligned with controlled value", async ({ page }) => {
    await I.clickTrigger()
    await I.clickItem("Vue")

    await expect(page.getByTestId("selected-items")).toContainText("React")
    await expect(page.getByTestId("selected-items")).not.toContainText("Vue")
  })
})
