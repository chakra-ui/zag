import { SplitterModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { grabSizes, seeSizes } from "./_utils"

let I: SplitterModel

test.describe("splitter / persistent layout", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/persistent-layout")
  })

  test("keeps the layout after a reload", async ({ page }) => {
    await I.focusResizeTrigger("nav:content")
    await I.pressKey("ArrowRight", 5)
    const sizes = await grabSizes(page)
    await page.reload()
    await seeSizes(page, sizes)
  })
})
