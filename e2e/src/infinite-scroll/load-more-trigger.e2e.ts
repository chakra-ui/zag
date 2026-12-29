import { expect, test, type Page } from "../../_test"
import { items, countItems, waitForSettled, hammerSentinel } from "./_utils"

const PAGE_SIZE = 20

const loadMoreButton = (page: Page) => page.getByRole("button", { name: /load more/i })

const autoLoadingCheckbox = (page: Page) => page.getByRole("checkbox", { name: /disable auto-loading/i })

test.describe("infinite scroll / manual trigger", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/infinite-scroll/load-more-trigger")
    await waitForSettled(page)
  })

  test("loads a page when the button is clicked", async ({ page }) => {
    const before = await countItems(page)
    await loadMoreButton(page).click()
    await expect(items(page)).toHaveCount(before + PAGE_SIZE)
  })

  test("disabled pauses auto-loading but not the manual trigger", async ({ page }) => {
    await autoLoadingCheckbox(page).click()
    const before = await countItems(page)

    const paused = await hammerSentinel(page, 3)
    expect(paused.after).toBe(before)

    await loadMoreButton(page).click()
    await expect(items(page)).toHaveCount(before + PAGE_SIZE)

    // the manual load must land back in the paused state, not re-arm the observer
    const stillPaused = await hammerSentinel(page, 3)
    expect(stillPaused.after).toBe(before + PAGE_SIZE)
  })
})
