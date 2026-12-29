import { ProgressModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ProgressModel

test.describe("progress / circular", () => {
  test.beforeEach(async ({ page }) => {
    I = new ProgressModel({ page, label: "Syncing" })
    await page.goto("/progress/circular")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should name the circle from the label", async () => {
    await I.seeAccessibleName("Syncing")
    await I.seeValue(40)
    await I.seeAccessibleValue("40%")
  })
})
