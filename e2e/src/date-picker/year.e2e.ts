import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

/** The `Selected:` line the example prints */
const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

let I: DatePickerModel

test.describe("date-picker / year view", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/year")
    await I.clickTrigger()
    await I.seeContent()
  })

  test("should render exactly the decade in view", async () => {
    const years = await I.grabCellValues("year")
    expect(years).toHaveLength(10)
    expect(years.at(-1)! - years.at(0)!).toBe(9)
  })

  test("should not disable any year without min or max", async () => {
    await I.dontSeeDisabledYearCell()
  })

  test("[keyboard] should move focus to the ends of the decade", async () => {
    const years = await I.grabCellValues("year")

    await I.focusYearCell(years.at(0)!)
    await I.pressKey("End")
    await I.seeYearCellIsFocused(years.at(-1)!)

    await I.pressKey("Home")
    await I.seeYearCellIsFocused(years.at(0)!)
  })
})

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

test.describe("date-picker / year inline", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/year-inline")
  })

  test("should only disable years outside min and max", async () => {
    await I.seeYearCellIsDisabled(2014)
    await I.seeYearCellIsDisabled(2036)

    await I.dontSeeYearCellIsDisabled(2015)
    await I.dontSeeYearCellIsDisabled(2035)
  })

  test("should keep years outside the decade in view selectable", async () => {
    await I.seeYearCellIsOutsideRange(2032)
    await I.dontSeeYearCellIsDisabled(2032)
  })

  test("should move the decade in view when one of them is clicked", async ({ page }) => {
    await I.clickYearCell(2032)

    await expect(page.locator("[data-testid=decade]")).toHaveText("2030-2039")
  })
})
