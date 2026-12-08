import { expect, test } from "../../_test"

const content = "[data-popover-content]"

test.describe("popover / late portal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/popover/late-portal")
    await page.click("[data-popover-trigger]")
    await expect(page.locator(content)).toBeVisible()
  })

  test("a press in a portal mounted after opening closes the popover", async ({ page }) => {
    await page.getByRole("button", { name: "Show panel", exact: true }).click()
    await page.getByRole("region", { name: "Panel", exact: true }).getByRole("paragraph").click()
    await expect(page.locator(content)).not.toBeVisible()
  })

  test("a press in a persistent element mounted after opening keeps the popover open", async ({ page }) => {
    await page.getByRole("button", { name: "Show pinned panel" }).click()
    const panel = page.getByRole("region", { name: "Pinned panel" })
    await panel.getByRole("paragraph").click()
    await expect(page.locator(content)).toBeVisible()

    await panel.getByRole("button", { name: "Hide pinned panel" }).click()
    await expect(page.locator(content)).toBeVisible()
  })
})
