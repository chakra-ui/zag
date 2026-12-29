import { MenuModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: MenuModel

test.describe("menu / composition", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/menu/filtering")
  })

  test("Enter confirms the composed text without choosing an item", async ({ page }) => {
    await I.clickTrigger()
    await page.getByRole("searchbox", { name: "Filter actions" }).focus()
    await I.pressKey("ArrowDown")

    await I.setComposition("e")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")

    await I.seeContent()
  })
})
