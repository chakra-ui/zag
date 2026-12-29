import { InfiniteScrollModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { a11y } from "../../_utils"
import { items, scrollToEnd, waitForSettled, hammerSentinel } from "./_utils"

const PAGE_SIZE = 20

const TOTAL = 100

async function loadUntilComplete(page: Page, model: InfiniteScrollModel, maxScrolls = 12) {
  for (let i = 0; i < maxScrolls; i++) {
    if ((await model.grabStatus()) === "complete") return
    await scrollToEnd(page)
    await page.waitForTimeout(400)
  }
}

let I: InfiniteScrollModel

test.describe("infinite scroll", () => {
  test.beforeEach(async ({ page }) => {
    I = new InfiniteScrollModel({ page })
    await page.goto("/infinite-scroll/basic")
    await waitForSettled(page)
  })

  // The machine emits almost no aria of its own: this guards the reference markup, since
  // the scroll container (and its `tabIndex`) is the consumer's responsibility
  test("should have no accessibility violations", async ({ page }) => {
    await I.checkAccessibility()
    await a11y(page)
  })

  test("loads the first page without scrolling", async ({ page }) => {
    await expect(items(page)).toHaveCount(PAGE_SIZE)
    await I.seeStatus("idle")
  })

  test("loads exactly one page per scroll, never two", async ({ page }) => {
    // the machine tears the observer down while loading, so pages cannot overlap
    await scrollToEnd(page)
    await expect(items(page)).toHaveCount(PAGE_SIZE * 2)
    await scrollToEnd(page)
    await expect(items(page)).toHaveCount(PAGE_SIZE * 3)
    await scrollToEnd(page)
    await expect(items(page)).toHaveCount(PAGE_SIZE * 4)
  })

  test("stops at the end and reports complete", async ({ page }) => {
    await loadUntilComplete(page, I)
    await expect(items(page)).toHaveCount(TOTAL)
    await I.seeStatus("complete")
  })

  test("shows the complete indicator and hides the loading one when done", async ({ page }) => {
    await loadUntilComplete(page, I)
    await I.seeIndicator("complete")
    await I.dontSeeIndicator("loading")
  })

  test("does not keep loading once complete", async ({ page }) => {
    await loadUntilComplete(page, I)
    const { before, after } = await hammerSentinel(page, 6)
    expect(after).toBe(before)
    expect(after).toBe(TOTAL)
  })
})
