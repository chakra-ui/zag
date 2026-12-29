import { TocModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { scrollHeadingTo, heading } from "./_utils"

let I: TocModel

test.describe("toc / content mounts after the toc", () => {
  test.beforeEach(async ({ page }) => {
    I = new TocModel({ page })
    await page.goto("/toc/late-content")
  })

  test("tracks headings that mount after the toc", async ({ page }) => {
    await heading(page, "installation").waitFor()
    await scrollHeadingTo(page, "installation", 40)
    await I.seeItemIsActive("Installation")
  })
})
