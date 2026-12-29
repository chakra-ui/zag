import { ScrollPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ScrollPickerModel

test.beforeEach(async ({ page }) => {
  I = new ScrollPickerModel({ page, label: "Framework" })
  await page.goto("/scroll-picker/basic")
})

test.describe("scroll-picker / focus ring", () => {
  test("clicking an item focuses the viewport without a focus ring", async () => {
    await I.clickItem("Solid")
    await I.dontSeeViewportFocusRing()
  })

  test("clicking the label focuses the viewport without a focus ring", async () => {
    await I.clickLabel()
    await I.dontSeeViewportFocusRing()
  })
})
