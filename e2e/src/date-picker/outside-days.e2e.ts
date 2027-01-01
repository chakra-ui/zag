import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

let I: DatePickerModel

test.describe("date-picker / outside days", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/range-calendar")
    // August 2026 takes six weeks, September five
    await I.selectYear(2026)
    await I.selectMonth(8)
    await I.seeDayCell("2026-08-01")
  })

  test("[keyboard] arrow keys carry on from a clicked outside day", async () => {
    await I.clickOutsideDayCell("2026-09-05")
    await I.seeDayCellIsFocused("2026-09-05")

    await I.pressKey("ArrowRight")
    await I.seeDayCellIsFocused("2026-09-06")
  })

  test("a range can end on an outside day", async ({ page }) => {
    await I.clickDayCell("2026-08-28")
    await I.clickOutsideDayCell("2026-09-02")
    await seeSelectedValue(page, "08/28/2026 → 09/02/2026")
  })
})
