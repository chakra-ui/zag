import { NavigationMenuModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: NavigationMenuModel

const seeViewportSize = async (page: Page) => {
  const viewport = page.locator("[data-navigation-menu-viewport]")
  await expect(viewport).toHaveCSS("--viewport-width", /\d+px/)
  await expect(viewport).toHaveCSS("--viewport-height", /\d+px/)
}

test.describe("navigation-menu / default value", () => {
  test.beforeEach(async ({ page }) => {
    I = new NavigationMenuModel({ page })
    await page.goto("/navigation-menu/default-value")
  })

  test("should be open on load", async () => {
    await I.seeContent("Products")
  })

  test("should measure the viewport on load", async ({ page }) => {
    await I.seeContent("Products")
    await seeViewportSize(page)
  })

  test("should close when pressing escape", async () => {
    await I.seeContent("Products")
    await I.pressKey("Escape")
    await I.dontSeeContent("Products")
  })

  test("should close when clicking outside", async () => {
    await I.seeContent("Products")
    await I.clickOutside()
    await I.dontSeeContent("Products")
  })
})
