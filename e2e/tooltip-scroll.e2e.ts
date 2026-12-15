import { expect, test } from "./_test"
import { testid } from "./_utils"

test.describe("tooltip / closeOnScroll", () => {
  test.skip(!!process.env.FRAMEWORK && process.env.FRAMEWORK !== "react", "React example")

  test.beforeEach(async ({ page }) => {
    await page.goto("/tooltip/scroll-sibling")
  })

  test("stays open when an unrelated container scrolls", async ({ page }) => {
    await page.locator(testid("outside-trigger")).hover()
    await expect(page.locator(testid("outside-tooltip"))).toBeVisible()

    await page.locator(testid("sibling-scroller")).evaluate((el) => {
      el.scrollTop = 200
    })
    await page.waitForTimeout(200)

    await expect(page.locator(testid("outside-tooltip"))).toBeVisible()
  })

  test("closes when a container of the trigger scrolls", async ({ page }) => {
    await page.locator(testid("inside-trigger")).hover()
    await expect(page.locator(testid("inside-tooltip"))).toBeVisible()

    await page.locator(testid("ancestor-scroller")).evaluate((el) => {
      el.scrollTop = 200
    })

    await expect(page.locator(testid("inside-tooltip"))).not.toBeVisible()
  })
})
