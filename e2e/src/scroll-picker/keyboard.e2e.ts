import { ScrollPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ScrollPickerModel

// The example logs each value change with its reason, newest first
const changeLog = (page: Page) => page.locator("pre", { hasText: /\((drag|scroll|keyboard|script)\)/ })

test.beforeEach(async ({ page }) => {
  I = new ScrollPickerModel({ page, label: "Framework" })
  await page.goto("/scroll-picker/basic")
})

test.describe("scroll-picker / keyboard", () => {
  test("arrow keys glide to the next enabled item and center it", async () => {
    await I.focusViewport()
    await I.pressKey("ArrowDown")
    await I.seeValueText("Solid")
    await I.seeItemIsCentered("Solid")

    await I.pressKey("ArrowDown")
    await I.seeValueText("Preact")
    await I.seeItemIsCentered("Preact")
  })

  test("Page Down moves a page of enabled items", async ({ page }) => {
    await I.focusViewport()
    await I.pressKey("PageDown")
    await I.seeValueText("Lit")
    await I.seeItemIsCentered("Lit")
    await expect(changeLog(page)).toHaveText("lit (keyboard)")
  })
})
