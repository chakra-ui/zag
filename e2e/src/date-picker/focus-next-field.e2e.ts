import { DatePickerModel } from "@zag-js/testing/playwright"
import { getLocalTimeZone, today } from "@internationalized/date"
import { test } from "../../_test"

const now = () => today(getLocalTimeZone())

/** A day of the current month */
const dayOfMonth = (day: number) => now().set({ day }).toString()

let I: DatePickerModel

test.describe("date-picker / focus moved on value change", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/focus-next-field")
  })

  test("should keep focus where onValueChange moved it", async ({ ui }) => {
    await I.clickTrigger()
    await I.clickDayCell(dayOfMonth(11))
    await ui.seeElementStaysFocused("next-field")
  })
})
