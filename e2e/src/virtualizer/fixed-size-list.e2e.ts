import { test } from "../../_test"
import { ListVirtualizerModel } from "../../models/virtualizer.model"

const isReact = !process.env.FRAMEWORK || process.env.FRAMEWORK === "react"

test.describe("virtualizer / fixed-size list", () => {
  test.skip(!isReact, "React perf example")

  test("reaches both ends from the keyboard", async ({ page }) => {
    const I = new ListVirtualizerModel(page, "Zag virtualizer performance list")
    await page.goto("/virtualizer/perf")

    await I.focus()

    await I.pressKey("End")
    await I.seeRowInViewport(99999)
    await I.seeViewportCovered()

    await I.pressKey("Home")
    await I.seeRowInViewport(0)
    await I.seeViewportCovered()
  })

  test("renders a window of rows after scrolling", async ({ page }) => {
    const I = new ListVirtualizerModel(page, "Zag virtualizer performance list")
    await page.goto("/virtualizer/perf")

    await I.scrollTo({ top: 12_000 })

    await I.seeRowInViewport(300)
    await I.seeViewportCovered()
    await I.seeRenderedRowsFewerThan(40)
    await I.seeRowHeight(300, 40)
  })
})
