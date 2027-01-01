import { expect, test, type Page } from "./_test"
import { openPopupWindow, pausePage } from "./_utils"

test.describe("tooltip / popup window", () => {
  let popup: Page

  test.beforeEach(async ({ page }) => {
    await page.goto("/tooltip/popup-window")
    popup = await openPopupWindow(page)
  })

  test("opens after its delay", async ({ page }) => {
    await pausePage(page)
    await popup.getByRole("button", { name: "Hover me" }).hover()
    await expect(popup.getByRole("tooltip")).toBeVisible()
  })

  test("leaves the page's timers alone when the popup closes during the delay", async ({ page }) => {
    const timerId = 987654
    await popup.evaluate((id) => {
      window.setTimeout = (() => id) as unknown as typeof window.setTimeout
    }, timerId)
    await page.evaluate(() => {
      const cleared: unknown[] = []
      const clearTimeout = window.clearTimeout
      window.clearTimeout = (id) => {
        cleared.push(id)
        clearTimeout(id)
      }
      Object.assign(window, { cleared })
    })

    await popup.getByRole("button", { name: "Hover me" }).hover()
    await popup.close()
    await page.getByRole("link", { name: "Accordion", exact: true }).click()
    await expect(page.getByRole("button", { name: "Open popup" })).toBeHidden()

    expect(await page.evaluate(() => (window as any).cleared)).not.toContain(timerId)
  })
})
