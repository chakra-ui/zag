import { expect, test, type Page } from "../../_test"

const menuContent = (page: Page) => page.locator("[data-menu-content]").filter({ hasText: "Edit" })
const contextContent = (page: Page) => page.locator("[data-menu-content]").filter({ hasText: "Copy" })

/** Opens the menu, then right-clicks the context trigger outside it */
async function openContextOverMenu(page: Page) {
  await page.getByRole("button", { name: "Actions" }).click()
  await expect(menuContent(page)).toBeVisible()
  // the open menu covers the middle of the trigger
  await page.getByText("Right Click here").click({ button: "right", position: { x: 20, y: 80 } })
}

test.describe("context menu / with menu", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/context-menu/with-menu")
  })

  test("right-clicking outside an open menu opens the context menu and keeps it open", async ({ page }) => {
    await openContextOverMenu(page)

    await expect(menuContent(page)).toBeHidden()
    await expect(contextContent(page)).toBeVisible()
    await expect(contextContent(page)).toBeFocused()
  })

  test("the context menu stays usable after the menu closes", async ({ page }) => {
    await openContextOverMenu(page)
    await expect(contextContent(page)).toBeFocused()

    await page.keyboard.press("ArrowDown")
    await expect(contextContent(page).getByText("Copy")).toHaveAttribute("data-highlighted")

    await page.keyboard.press("Enter")
    await expect(contextContent(page)).toBeHidden()
  })

  test("Escape closes only the context menu", async ({ page }) => {
    await openContextOverMenu(page)
    await expect(contextContent(page)).toBeFocused()

    await page.keyboard.press("Escape")
    await expect(contextContent(page)).toBeHidden()
    await expect(menuContent(page)).toBeHidden()
  })

  test("opening the menu closes an open context menu", async ({ page }) => {
    await page.getByText("Right Click here").click({ button: "right" })
    await expect(contextContent(page)).toBeVisible()

    await page.getByRole("button", { name: "Actions" }).click()
    await expect(contextContent(page)).toBeHidden()
    await expect(menuContent(page)).toBeVisible()
  })

  test("right-clicking the context trigger again keeps the context menu open", async ({ page }) => {
    await openContextOverMenu(page)
    await expect(contextContent(page)).toBeVisible()

    await page.getByText("Right Click here").click({ button: "right", position: { x: 40, y: 20 } })
    await expect(contextContent(page)).toBeVisible()
    await expect(menuContent(page)).toBeHidden()
  })
})
