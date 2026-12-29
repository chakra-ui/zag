import { SelectModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: SelectModel

test.describe("select / composition", () => {
  test.beforeEach(async ({ page }) => {
    I = new SelectModel({ page })
    await page.goto("/select/with-search")
  })

  test("Enter confirms the composed text without selecting an item", async ({ page }) => {
    await I.clickTrigger()
    await page.getByRole("searchbox", { name: "Filter countries" }).focus()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Andorra")

    await I.setComposition("an")
    await I.pressKey("Enter")

    await I.seeContent()
    await expect(page.locator("[data-select-trigger]")).toHaveText("Select country")
  })
})
