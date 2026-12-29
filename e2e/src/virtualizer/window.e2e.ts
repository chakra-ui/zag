import { test } from "../../_test"
import { a11y } from "../../_utils"
import { WindowVirtualizerModel } from "../../models/virtualizer.model"

const flushSyncWarning = "flushSync was called from inside a lifecycle method"

test.describe("virtualizer / window", () => {
  test("scrolls the document and scrolls back to the top", async ({ page, ui }) => {
    const I = new WindowVirtualizerModel(page)
    await page.goto("/virtualizer/window")

    await ui.dontSeeInConsole(flushSyncWarning, 3000)
    await a11y(page, "main")

    await I.scrollDocumentTo(2000)
    await I.seeDocumentScrollTopGreaterThan(1000)
    await I.dontSeeRow(0)

    // Scrolls the list's first row back into view, not the document to 0
    await ui.clickButton("Scroll to top")
    await I.seeRowInViewport(0)
  })
})
