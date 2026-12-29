import { expect, test } from "../../_test"

const area = "[data-timer-area]"

const readTime = (page: import("@playwright/test").Page) =>
  page.locator(area).evaluate((el) => el.textContent!.replace(/\s+/g, ""))

test.describe("timer / countdown", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/timer/countdown")
  })

  test("countdown counts down", async ({ page }) => {
    const start = await readTime(page)
    await expect.poll(() => readTime(page), { timeout: 3000 }).not.toBe(start)
    expect((await readTime(page)) < start).toBe(true)
  })
})
