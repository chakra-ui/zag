import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

/** The `Selected:` line the example prints */
const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

let I: DatePickerModel

test.describe("date-picker / year range", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/year-range")

    await I.clickTrigger()
    await I.seeContent()
  })

  test("[pointer] should show the hovered range ahead of the anchor", async () => {
    await I.clickYearCell(2022)
    await I.hoverYearCell(2027)

    await I.seeYearsInHoverRange([2022, 2023, 2024, 2025, 2026, 2027])
  })

  test("[pointer] should show the hovered range behind the anchor", async () => {
    await I.clickYearCell(2022)
    await I.hoverYearCell(2021)

    await I.seeYearsInHoverRange([2021, 2022])
  })

  test("[pointer] should carry the range across decades", async ({ page }) => {
    await I.clickYearCell(2022)
    await I.clickNextTrigger({ view: "year" })

    await I.hoverYearCell(2033)
    await I.seeYearsInHoverRange([2030, 2031, 2032, 2033])

    await I.clickYearCell(2033)
    await seeSelectedValue(page, "2022, 2033")
  })
})
