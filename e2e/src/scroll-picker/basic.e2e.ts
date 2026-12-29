import { ScrollPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ScrollPickerModel

test.beforeEach(async ({ page }) => {
  I = new ScrollPickerModel({ page, label: "Framework" })
  await page.goto("/scroll-picker/basic")
})

test.describe("scroll-picker / accessibility", () => {
  test("has no accessibility violations", async () => {
    await I.checkAccessibility()
  })
})
