import { expect, test, type Page } from "../../_test"

// role queries don't treat `inert` as hidden, so drop dialogs under inert content
const exposedDialog = (page: Page, name: string) =>
  page.getByRole("dialog", { name }).filter({ visible: true }).and(page.locator(":not([inert] *, [inert])"))

test.describe("dialog / nested premounted", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/dialog/nested-premounted")
    await page.getByRole("button", { name: "Open Dialog 1" }).click()
  })

  test("exposes only the topmost dialog to assistive technology", async ({ page }) => {
    await page.getByRole("button", { name: "Open Dialog 2" }).click()
    await expect(exposedDialog(page, "Dialog 2")).toBeVisible()
    await expect(exposedDialog(page, "Dialog 1")).toHaveCount(0)

    await page.getByRole("button", { name: "Open Dialog 3" }).click()
    await expect(exposedDialog(page, "Dialog 3")).toBeVisible()
    await expect(exposedDialog(page, "Dialog 2")).toHaveCount(0)

    await page.keyboard.press("Escape")
    await expect(exposedDialog(page, "Dialog 2")).toBeVisible()
    await expect(exposedDialog(page, "Dialog 1")).toHaveCount(0)

    await page.keyboard.press("Escape")
    await expect(exposedDialog(page, "Dialog 1")).toBeVisible()

    await page.keyboard.press("Escape")
    await expect(page.locator("[inert]")).toHaveCount(0)
  })

  test("exposes a menu opened from inside the dialog", async ({ page }) => {
    await page.getByRole("button", { name: "Actions" }).click()

    await expect(page.getByRole("menu")).toBeVisible()
    await expect(page.getByRole("menuitem", { name: "Rename" })).toBeVisible()
  })
})
