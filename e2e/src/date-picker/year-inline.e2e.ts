import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / year inline", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/year-inline")
  })

  test("should only disable years outside min and max", async () => {
    await I.seeYearCellIsDisabled(2014)
    await I.seeYearCellIsDisabled(2036)

    await I.dontSeeYearCellIsDisabled(2015)
    await I.dontSeeYearCellIsDisabled(2035)
  })

  test("should keep years outside the decade in view selectable", async () => {
    await I.seeYearCellIsOutsideRange(2032)
    await I.dontSeeYearCellIsDisabled(2032)
  })

  test("should move the decade in view when one of them is clicked", async ({ page }) => {
    await I.clickYearCell(2032)

    await expect(page.locator("[data-testid=decade]")).toHaveText("2030-2039")
  })
})
