import { ProgressModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ProgressModel

test.describe("progress / indeterminate", () => {
  test.beforeEach(async ({ page }) => {
    I = new ProgressModel({ page, label: "Loading files" })
    await page.goto("/progress/indeterminate")
  })

  test("should leave out the value", async () => {
    await I.seeIsIndeterminate()
  })
})
