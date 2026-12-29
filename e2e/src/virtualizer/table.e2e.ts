import { test } from "../../_test"
import { TableVirtualizerModel } from "../../models/virtualizer.model"

test.describe("virtualizer / table", () => {
  let I: TableVirtualizerModel

  test.beforeEach(async ({ page }) => {
    I = new TableVirtualizerModel(page)
    await page.goto("/virtualizer/table")
  })

  test("windows rows and columns", async () => {
    await I.seeRenderedRowsFewerThan(40)
    await I.seeColumnsFewerThan(20)
    await I.dontSeeColumn(60)
  })

  test("keeps header and body columns aligned after scrolling", async () => {
    await I.scrollTo({ top: 2000, left: 3000 })

    await I.seeColumnRendered(30)
    await I.seeColumnAligned(60, 30)
    await I.seeViewportCovered()
  })

  test("keeps the pinned column at the start edge", async () => {
    await I.scrollTo({ left: 3000 })

    await I.seeColumnRendered(30)
    await I.seeColumnPinnedAt(0, 1)
  })

  test("scrolls to the last column from the keyboard", async () => {
    await I.focus()
    await I.pressKey("End")

    await I.seeColumnRendered(60)
    await I.seeHeaderColumnFullyVisible(60)
    await I.seeStatus("Metric 60")
  })

  test("pages rows from the keyboard and keeps the active row mounted", async () => {
    await I.focus()
    await I.pressKey("PageDown", 3)
    await I.seeStatus("Active 31")

    await I.scrollTo({ top: 6000 })

    await I.seeRowRetainedOutOfLayout(30)
  })

  test("loads more rows at the end", async () => {
    await I.seeStatus("Loaded 200 of")

    await I.scrollTo({ top: 100_000 })

    await I.seeStatus("Loaded 400 of")
  })
})
