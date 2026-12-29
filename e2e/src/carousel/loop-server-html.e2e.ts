import { test as baseTest } from "@playwright/test"
import { expect } from "../../_test"
import { part } from "../../_utils"

// The shared fixture waits for the example to hydrate, which needs scripts
baseTest.describe("carousel / loop / server html", () => {
  baseTest.use({ javaScriptEnabled: false })
  baseTest.skip(["solid", "preact"].includes(process.env.FRAMEWORK ?? ""), "rendered on the client only")

  baseTest("starts on the first slides, with copies added only once mounted", async ({ page }) => {
    await page.goto("/carousel/loop")

    await expect(page.locator(`${part("carousel", "item")}[data-clone]`)).toHaveCount(0)
    await expect(page.locator(`${part("carousel", "item")}[data-index="0"]`)).toBeInViewport({ ratio: 0.9 })
  })
})
