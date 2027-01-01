import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

const moveDate = (page: Page) => page.getByRole("button", { name: "Move to 12 January" }).click()

const removeDate = (page: Page) => page.getByRole("button", { name: "Remove date" }).click()

let I: DatePickerModel

// September 15 to February 10, with November 2 selected
test.describe("date-picker / controlled inline", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/controlled-inline")
  })

  test("shows the month of a date its owner sets", async ({ page }) => {
    await moveDate(page)
    await seeSelectedValue(page, "01/12/2027")
    await I.seeDayCell("2027-01-12")
  })

  test("shows the month again when the owner sets the same date later", async ({ page }) => {
    await moveDate(page)
    await I.seeDayCell("2027-01-12")

    await removeDate(page)
    await I.clickNextTrigger()
    await I.seeDayCell("2027-02-01")

    await moveDate(page)
    await I.seeDayCell("2027-01-12")
  })

  test("stays on the month when its owner removes the date", async ({ page }) => {
    await I.clickNextTrigger()
    await I.seeDayCell("2026-12-02")

    await removeDate(page)
    await seeSelectedValue(page, "")
    await I.seeDayCell("2026-12-02")
  })

  test("moving the date doesn't take focus", async ({ page }) => {
    await moveDate(page)
    await I.seeDayCell("2027-01-12")
    await expect(page.getByRole("button", { name: "Move to 12 January" })).toBeFocused()
  })

  test("the previous button stops at the month holding min", async () => {
    await I.clickPreviousTrigger()
    await I.seeDayCell("2026-10-02")

    await I.clickPreviousTrigger()
    await I.seeDayCell("2026-09-15")
    await I.seePreviousTriggerIsDisabled()
  })

  test("the months holding min and max can be chosen", async () => {
    await I.clickViewTrigger()
    await I.dontSeeMonthCellIsDisabled(9)
    await I.seeMonthCellIsDisabled(8)

    await I.clickMonthCell(9)
    await I.seeDayCellIsFocused("2026-09-15")
  })

  test("the month select offers the month holding min", async () => {
    await I.selectMonth(9)
    await I.seeDayCell("2026-09-15")
  })
})
