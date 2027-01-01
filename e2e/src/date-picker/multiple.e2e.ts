import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / multiple", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/multi")

    await I.enterDate("11/10/2026")
    await I.clickTrigger()
    await I.seeDayCellIsSelected("2026-11-10")
  })

  test("[pointer] clicking days adds and removes them, and the calendar stays open", async () => {
    await I.clickDayCell("2026-11-12")
    await I.clickDayCell("2026-11-05")

    await I.seeDayCellIsSelected("2026-11-05")
    await I.seeDayCellIsSelected("2026-11-10")
    await I.seeDayCellIsSelected("2026-11-12")

    await I.clickDayCell("2026-11-10")
    await I.dontSeeDayCellIsSelected("2026-11-10")
    await I.seeDayCellIsSelected("2026-11-05")
    await I.seeContent()
  })

  test("[keyboard] Enter and Space add and remove the focused day", async () => {
    await I.pressKey("ArrowRight")
    await I.seeDayCellIsFocused("2026-11-11")

    await I.pressKey("Enter")
    await I.seeDayCellIsSelected("2026-11-11")
    await I.seeDayCellIsSelected("2026-11-10")

    await I.pressKey("Space")
    await I.dontSeeDayCellIsSelected("2026-11-11")
    await I.seeDayCellIsSelected("2026-11-10")
  })

  test("removing a day in a later month stays on that month", async () => {
    await I.clickNextTrigger()
    await I.clickDayCell("2026-12-15")
    await I.seeDayCellIsSelected("2026-12-15")

    await I.clickDayCell("2026-12-15")
    await I.dontSeeDayCellIsSelected("2026-12-15")
    await I.seeDayCell("2026-12-15")
  })

  test("the clear trigger removes every day", async () => {
    await I.clickDayCell("2026-11-12")
    await I.seeDayCellIsSelected("2026-11-12")

    await I.clickClearTrigger()
    await I.seeInputValue("")
  })
})
