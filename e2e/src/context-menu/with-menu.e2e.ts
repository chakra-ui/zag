import { expect, test } from "../../_test"

test.describe("context menu / with menu", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/context-menu/with-menu")
  })

  test("right-clicking outside an open menu opens the context menu and keeps it open", async ({ page }) => {
    const menuContent = page.locator("[data-menu-content]").filter({ hasText: "Edit" })
    const contextContent = page.locator("[data-menu-content]").filter({ hasText: "Copy" })

    await page.getByRole("button", { name: "Actions" }).click()
    await expect(menuContent).toBeVisible()

    // the open menu covers the middle of the trigger
    await page.getByText("Right Click here").click({ button: "right", position: { x: 20, y: 80 } })

    await expect(menuContent).toBeHidden()
    await expect(contextContent).toBeVisible()
    await expect(contextContent).toBeFocused()
  })
})
