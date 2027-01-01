import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / month view", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/month")

    await I.clickTrigger()
    await I.seeContent()
  })

  test("opens on the month view when minView is month", async () => {
    await I.seeView("month")
  })

  test("should render every month of the year in view", async () => {
    expect(await I.grabCellValues("month")).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  })

  test("should not disable any month without min or max", async () => {
    await I.dontSeeDisabledMonthCell()
  })

  test("[keyboard] should move focus to the ends of the year", async () => {
    await I.focusMonthCell(1)

    await I.pressKey("End")
    await I.seeMonthCellIsFocused(12)

    await I.pressKey("Home")
    await I.seeMonthCellIsFocused(1)
  })
})
