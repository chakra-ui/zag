import { expect, test } from "../../_test"
import { a11y } from "../../_utils"

const flushSyncWarning = "flushSync was called from inside a lifecycle method"

const perfRoutes = ["/virtualizer/perf", "/virtualizer/perf-variable", "/virtualizer/perf-dynamic"] as const

test.describe("virtualizer / perf smoke", () => {
  test.describe.configure({ timeout: 120_000 })

  for (const path of perfRoutes) {
    test(path, async ({ page, ui }) => {
      await page.goto(path)

      await ui.dontSeeInConsole(flushSyncWarning, 3000)
      await expect(page.getByRole("heading", { name: "@zag-js/virtualizer" })).toBeVisible()
      await a11y(page, "main")
    })
  }
})
