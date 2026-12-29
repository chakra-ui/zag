import { test } from "../../_test"
import { a11y } from "../../_utils"
import { VirtualizerModel } from "../../models/virtualizer.model"

const flushSyncWarning = "flushSync was called from inside a lifecycle method"

const virtualizerRoutes = [
  "/virtualizer/list",
  "/virtualizer/grid",
  "/virtualizer/padding",
  "/virtualizer/scroll-padding",
  "/virtualizer/sticky",
  "/virtualizer/infinite-scroll",
  "/virtualizer/table",
] as const

const componentRoutes = [
  "/select/virtualized",
  "/combobox/virtualized",
  "/listbox/virtualized",
  "/gridlist/virtualized",
  "/tree-view/virtualized",
  "/dnd/virtualized",
] as const

test.describe("virtualizer / smoke", () => {
  for (const path of virtualizerRoutes) {
    test(path, async ({ page, ui }) => {
      const I = new VirtualizerModel(page, (p) => p.locator("main").locator("div[style*='overflow']").first())
      await page.goto(path)

      await ui.dontSeeInConsole(flushSyncWarning, 3000)
      await a11y(page, "main")

      await I.scrollTo({ top: 400 })
      await I.seeScrollTopGreaterThan(0)
    })
  }

  for (const path of componentRoutes) {
    test(path, async ({ page, ui }) => {
      await page.goto(path)

      await ui.dontSeeInConsole(flushSyncWarning, 3000)
      await a11y(page, "main")
    })
  }
})
