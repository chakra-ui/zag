import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / views", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/basic")

    await I.enterDate("11/02/2026")
    await I.clickTrigger()
    await I.seeDayCellIsFocused("2026-11-02")
  })

  test("[keyboard] should keep focus on a cell when the view changes", async () => {
    await I.clickViewTrigger({ interactionType: "keyboard" })
    await I.seeMonthCellIsFocused(11)

    await I.clickViewTrigger({ view: "month", interactionType: "keyboard" })
    await I.seeYearCellIsFocused(2026)

    await I.pressKey("Enter")
    await I.seeMonthCellIsFocused(11)

    await I.pressKey("Enter")
    await I.seeDayCellIsFocused("2026-11-02")

    await I.pressKey("ArrowRight")
    await I.seeDayCellIsFocused("2026-11-03")
  })

  test("picking a year and a month leads back to the days", async () => {
    await I.clickViewTrigger()
    await I.seeMonthCellIsFocused(11)

    await I.clickViewTrigger({ view: "month" })
    await I.seeYearCellIsFocused(2026)

    await I.clickYearCell(2028)
    await I.seeView("month")

    await I.clickMonthCell(2)
    await I.seeView("day")
    await I.seeDayCellIsFocused("2028-02-02")
  })

  test("Page Down and Page Up move a year in the month view", async () => {
    await I.clickViewTrigger()
    await I.seeMonthCellIsFocused(11)

    await I.pressKey("PageDown")
    await I.seeMonthCellIsFocused(11)

    await I.pressKey("Enter")
    await I.seeDayCellIsFocused("2027-11-02")

    await I.clickViewTrigger()
    await I.seeMonthCellIsFocused(11)

    await I.pressKey("PageUp")
    await I.seeMonthCellIsFocused(11)

    await I.pressKey("Enter")
    await I.seeDayCellIsFocused("2026-11-02")
  })

  test("Page Down and Page Up move a decade in the year view", async () => {
    await I.clickViewTrigger()
    await I.clickViewTrigger({ view: "month" })
    await I.seeYearCellIsFocused(2026)

    await I.pressKey("PageDown")
    await I.seeYearCellIsFocused(2036)

    await I.pressKey("PageUp")
    await I.seeYearCellIsFocused(2026)
  })

  test("reopening starts on the day view again", async () => {
    await I.clickViewTrigger()
    await I.seeView("month")

    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeView("day")
    await I.seeDayCellIsFocused("2026-11-02")
  })

  test("reopening after browsing shows the selected date", async () => {
    await I.pressKey("PageDown")
    await I.seeDayCellIsFocused("2026-12-02")

    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeDayCellIsFocused("2026-11-02")
  })
})
