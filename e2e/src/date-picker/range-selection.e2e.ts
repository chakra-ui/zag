import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / range selection", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/range")

    await I.enterDate("11/10/2026")
    await I.enterDate("11/14/2026", { index: 1 })
    await I.clickTrigger()
    await I.seeDayCellIsRangeStart("2026-11-10")
  })

  test("an end before the start swaps them", async () => {
    await I.clickDayCell("2026-11-20")
    await I.seeInputValue("11/20/2026")

    await I.clickDayCell("2026-11-16")
    await I.seeInputValue("11/16/2026")
    await I.seeInputValue("11/20/2026", { index: 1 })
    await I.dontSeeContent()
  })

  test("the same day can start and end the range", async () => {
    await I.clickDayCell("2026-11-20")
    await I.seeInputValue("", { index: 1 })

    await I.clickDayCell("2026-11-20")
    await I.seeInputValue("11/20/2026")
    await I.seeInputValue("11/20/2026", { index: 1 })
  })

  test("[keyboard] arrow keys carry on from a clicked start", async () => {
    await I.clickDayCell("2026-11-20")
    await I.seeDayCellIsRangeStart("2026-11-20")

    await I.pressKey("ArrowRight")
    await I.seeDayCellIsFocused("2026-11-21")

    await I.pressKey("Enter")
    await I.seeInputValue("11/20/2026")
    await I.seeInputValue("11/21/2026", { index: 1 })
  })
})
