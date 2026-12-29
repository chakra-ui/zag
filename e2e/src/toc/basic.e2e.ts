import { expect, test } from "../../_test"
import { TocModel } from "@zag-js/testing/playwright"

let I: TocModel

test.describe("toc", () => {
  test.beforeEach(async ({ page }) => {
    I = new TocModel({ page })
    await page.goto("/toc/indicator")
  })

  test("marks every visible heading as active when multiple", async ({ controls }) => {
    await controls.bool("multiple", true)
    await expect.poll(async () => (await I.grabActiveItems()).length).toBeGreaterThan(1)
  })
})
