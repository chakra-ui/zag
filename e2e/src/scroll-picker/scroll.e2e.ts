import { ScrollPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ScrollPickerModel

// The example logs each value change with its reason, newest first
const changeLog = (page: Page) => page.locator("pre", { hasText: /\((drag|scroll|keyboard|script)\)/ })

test.beforeEach(async ({ page }) => {
  I = new ScrollPickerModel({ page, label: "Framework" })
  await page.goto("/scroll-picker/basic")
})

test.describe("scroll-picker / scroll", () => {
  test("a wheel selects the item it stops on", async ({ page }) => {
    await I.wheelViewport({ deltaY: 36 })
    await I.seeValueText("Solid")
    await I.seeItemIsCentered("Solid")
    await expect(changeLog(page)).toHaveText("solid (scroll)")
  })
})
