import { expect, test } from "../../_test"
import { scroller, waitForSettled } from "./_utils"

test.describe("infinite scroll / horizontal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/infinite-scroll/horizontal")
    await waitForSettled(page)
  })

  test("scrolls on the inline axis rather than growing to fit its content", async ({ page }) => {
    const { scrollWidth, clientWidth } = await page.locator(scroller).evaluate((el) => ({
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }))
    expect(scrollWidth).toBeGreaterThan(clientWidth)
  })
})
