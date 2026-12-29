import { NavigationMenuModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const search = (page: Page) => page.getByRole("searchbox", { name: "Search guides" })

let I: NavigationMenuModel

test.describe("navigation-menu / links", () => {
  test.beforeEach(async ({ page }) => {
    I = new NavigationMenuModel({ page })
    await page.goto("/navigation-menu/links")
    await I.clickTrigger("Guides")
    await I.seeContent("Guides")
  })

  test("a search field in a panel keeps its arrow, Home and End keys", async ({ page }) => {
    await search(page).fill("tab")
    await I.pressKey("ArrowLeft")
    await I.type("x")
    await expect(search(page)).toHaveValue("taxb")

    await I.pressKey("Home")
    await I.type("y")
    await expect(search(page)).toHaveValue("ytaxb")

    await I.pressKey("End")
    await I.type("z")
    await expect(search(page)).toHaveValue("ytaxbz")

    await I.pressKey("ArrowDown")
    await expect(search(page)).toBeFocused()
  })
})
