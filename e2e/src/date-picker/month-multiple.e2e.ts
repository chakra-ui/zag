import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / month multiple", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/multi-month")
  })

  test("selecting beyond the max does not crash", async () => {
    await I.clickTrigger()

    await I.clickMonthCell(1)
    await I.clickMonthCell(2)
    await I.seeMonthCellIsSelected(1)
    await I.seeMonthCellIsSelected(2)

    // third selection must be rejected without throwing
    await I.clickMonthCell(3)
    await I.dontSeeMonthCellIsSelected(3)
    await I.seeMonthCellIsSelected(1)
  })
})
