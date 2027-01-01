import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / month inline", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/month-inline")
  })

  test("should only disable months outside min and max", async () => {
    // constrained to march through september
    await I.seeMonthCellIsDisabled(1)
    await I.seeMonthCellIsDisabled(2)
    await I.seeMonthCellIsDisabled(10)
    await I.seeMonthCellIsDisabled(11)
    await I.seeMonthCellIsDisabled(12)
    await I.dontSeeMonthCellIsDisabled(3)
    await I.dontSeeMonthCellIsDisabled(6)
    await I.dontSeeMonthCellIsDisabled(9)
  })

  test("should select a month within the range", async ({ page }) => {
    await I.clickMonthCell(6)

    await expect(page.locator("[data-testid=selected]")).not.toHaveText("none")
  })
})
