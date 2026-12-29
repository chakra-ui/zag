import { InfiniteScrollModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"
import { scrollToEnd, waitForSettled } from "./_utils"

async function loadUntilComplete(page: Page, model: InfiniteScrollModel, maxScrolls = 12) {
  for (let i = 0; i < maxScrolls; i++) {
    if ((await model.grabStatus()) === "complete") return
    await scrollToEnd(page)
    await page.waitForTimeout(400)
  }
}

let I: InfiniteScrollModel

test.describe("infinite scroll / window scroll", () => {
  test.beforeEach(async ({ page }) => {
    I = new InfiniteScrollModel({ page })
    await page.goto("/infinite-scroll/window-scroll")
    await waitForSettled(page)
  })

  test("loads when the page itself is the scroller", async ({ page }) => {
    await loadUntilComplete(page, I)
    await I.seeIndicator("complete")
  })
})
