import { TooltipModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// machine defaults
const OPEN_DELAY = 400

const advance = (page: Page, ms: number) => page.clock.runFor(ms)

let row: TooltipModel
let download: TooltipModel

test.describe("tooltip / nested triggers", () => {
  test.beforeEach(async ({ page }) => {
    row = new TooltipModel({ locator: page.getByRole("group", { name: "Report.pdf" }), name: "row" })
    download = new TooltipModel({ locator: page.getByRole("button", { name: "Download" }), name: "download" })
    await page.clock.install()
    await page.goto("/tooltip/nested")
  })

  test("hovering the inner trigger opens only its tooltip", async ({ page }) => {
    await download.hoverTrigger()
    await advance(page, OPEN_DELAY * 2)
    await download.seeContent()
    await row.dontSeeContent()
  })

  test("the outer tooltip closes on the inner trigger, and comes back after it", async ({ page }) => {
    await row.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await row.seeContent()

    await download.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await download.seeContent()
    await row.dontSeeContent()

    await row.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await row.seeContent()
    await download.dontSeeContent()
  })

  test("the outer tooltip doesn't open after moving to the inner trigger during its delay", async ({ page }) => {
    await row.hoverTrigger()
    await download.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await download.seeContent()
    await row.dontSeeContent()
  })

  test("focusing the inner trigger opens only its tooltip", async ({ page }) => {
    await page.getByRole("button", { name: "Share" }).focus()
    await download.pressKey("Shift+Tab")
    await download.seeTriggerIsFocused()
    await advance(page, OPEN_DELAY)
    await download.seeContent()
    await row.dontSeeContent()
  })

  test("focus moving back to the outer trigger opens the outer tooltip", async () => {
    await row.focusTrigger()
    await row.pressKey("Tab")
    await download.seeContent()

    await download.pressKey("Shift+Tab")
    await row.seeTriggerIsFocused()
    await row.seeContent()
    await download.dontSeeContent()
  })
})
