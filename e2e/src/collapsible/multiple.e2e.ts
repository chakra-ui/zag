import { expect, test, type Page } from "../../_test"

const contents = (page: Page) => page.locator("[data-collapsible-content]")

test.describe("collapsible / multiple", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/collapsible/multiple")
  })

  test("reordering open ones doesn't replay the open animation", async ({ page, ui }) => {
    await expect(contents(page).filter({ visible: true })).toHaveCount(3)

    await ui.clickButton("reverse")
    await ui.see("list:3,2,1")
    await expect(contents(page).and(page.locator("[data-state]"))).toHaveCount(0)
  })

  test("one state opens and closes them all", async ({ page, ui }) => {
    await ui.clickButton("toggle collapse")
    await expect(contents(page).filter({ visible: true })).toHaveCount(0)

    await ui.clickButton("toggle collapse")
    await expect(contents(page).filter({ visible: true })).toHaveCount(3)
  })
})
