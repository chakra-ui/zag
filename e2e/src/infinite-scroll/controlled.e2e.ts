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

test.describe("infinite scroll / controlled loading", () => {
  test.beforeEach(async ({ page }) => {
    I = new InfiniteScrollModel({ page })
    await page.goto("/infinite-scroll/controlled")
    await waitForSettled(page)
  })

  test("cycles idle -> loading -> idle from the controlled prop", async ({ page }) => {
    await I.seeStatus("idle")
    await scrollToEnd(page)
    await I.seeStatus("loading")
    await I.seeStatus("idle")
  })

  test("reaches completion", async ({ page }) => {
    await loadUntilComplete(page, I)
    await I.seeStatus("complete")
  })
})
