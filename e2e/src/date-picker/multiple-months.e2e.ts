import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / multiple months", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/multiple-months")

    await I.enterDate("11/12/2026")
    await I.clickTrigger()
  })

  test("names both visible months", async () => {
    await I.seeTableName("November 2026 - December 2026")

    await I.clickNextTrigger()
    await I.seeTableName("January 2027 - February 2027")
  })
})
