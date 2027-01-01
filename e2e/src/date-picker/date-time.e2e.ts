import { DatePickerModel } from "@zag-js/testing/playwright"
import { getLocalTimeZone, today } from "@internationalized/date"
import { expect, test } from "../../_test"

/** A day of the current month */
const dayOfMonth = (day: number) => today(getLocalTimeZone()).set({ day }).toString()

test.describe("date-picker / date time", () => {
  test("picking another day keeps the time", async ({ page }) => {
    const I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/date-time")

    await I.clickTrigger()
    await I.clickDayCell(dayOfMonth(10))

    await page.locator("input[type=time]").fill("14:30")
    await expect(page.locator(".date-output")).toContainText(`${dayOfMonth(10)} 14:30`)

    await I.clickDayCell(dayOfMonth(12))
    await expect(page.locator(".date-output")).toContainText(`${dayOfMonth(12)} 14:30`)
  })
})
