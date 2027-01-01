import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / month range", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/month-range")

    await I.clickTrigger()
    await I.seeContent()
  })

  test("[pointer] should show the hovered range ahead of the anchor", async () => {
    await I.clickMonthCell(3)
    await I.hoverMonthCell(7)

    await I.seeMonthsInHoverRange([3, 4, 5, 6, 7])
  })

  test("[pointer] should show the hovered range behind the anchor", async () => {
    await I.clickMonthCell(7)
    await I.hoverMonthCell(5)

    await I.seeMonthsInHoverRange([5, 6, 7])
  })

  test("[pointer] should carry the range across years", async () => {
    await I.clickMonthCell(10)
    await I.clickNextTrigger({ view: "month" })

    await I.hoverMonthCell(3)
    await I.seeMonthsInHoverRange([1, 2, 3])
  })
})
