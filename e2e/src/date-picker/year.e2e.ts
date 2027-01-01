import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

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
