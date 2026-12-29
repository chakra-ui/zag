import { ScrollPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { part } from "../../_utils"

let I: ScrollPickerModel

// The example logs each value change with its reason, newest first
const changeLog = (page: Page) => page.locator("pre", { hasText: /\((drag|scroll|keyboard|script)\)/ })

test.beforeEach(async ({ page }) => {
  I = new ScrollPickerModel({ page, label: "Framework" })
  await page.goto("/scroll-picker/basic")
})

test.describe("scroll-picker / flick", () => {
  test("a flick selects once, for the drag, and rests on that item", async ({ page }) => {
    await I.flick(22)
    // The drag's last scroll can end after the release; this is that late end
    await page.locator(part("scroll-picker", "viewport")).first().dispatchEvent("scrollend")
    await I.seeIsAtRest()

    const value = await I.grabValueText()
    await expect(changeLog(page)).toHaveText(`${value!.toLowerCase()} (drag)`)
    await I.seeItemIsCentered(value!)
  })
})
