import { today } from "@internationalized/date"
import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

// The real date, since a faked browser clock disagrees with pages rendered on the server
const TODAY = today("UTC").toString()
const NEXT_MONTH = today("UTC").add({ months: 1 }).toString()

let I: DatePickerModel

test.describe("date-picker / reopen", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
  })

  test("goes back to today after browsing without picking", async ({ page }) => {
    await page.goto("/date-picker/basic")

    await I.clickTrigger()
    await I.seeDayCellIsFocused(TODAY)

    await I.pressKey("PageDown")
    await I.seeDayCellIsFocused(NEXT_MONTH)

    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeDayCellIsFocused(TODAY)
  })

  test("Alt + ArrowDown goes back to today after browsing", async ({ page }) => {
    await page.goto("/date-picker/basic")

    await I.clickTrigger()
    await I.pressKey("PageDown")
    await I.seeDayCellIsFocused(NEXT_MONTH)

    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.focusInput()
    await I.pressKey("Alt+ArrowDown")
    await I.seeDayCellIsFocused(TODAY)
  })

  test("goes back to today after a click outside", async ({ page, ui }) => {
    await page.goto("/date-picker/basic")

    await I.clickTrigger()
    await I.clickNextTrigger()
    await I.seeDayCell(NEXT_MONTH)

    await ui.clickButton("Outside Element")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeDayCellIsFocused(TODAY)
  })

  test("goes back to `defaultFocusedValue` after browsing", async ({ page }) => {
    await page.goto("/date-picker/range-unavailable")

    await I.clickTrigger()
    await I.seeDayCellIsFocused("2025-06-02")

    await I.pressKey("PageDown")
    await I.seeDayCellIsFocused("2025-07-02")

    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeDayCellIsFocused("2025-06-02")
  })

  test("a selected date wins over `defaultFocusedValue`", async ({ page }) => {
    await page.goto("/date-picker/range-unavailable")

    await I.enterDate("07/08/2025")
    await I.clickTrigger()
    await I.seeDayCellIsFocused("2025-07-08")
  })

  test("goes back to today, not to a cleared `defaultValue`", async ({ page }) => {
    await page.goto("/date-picker/trigger-only")

    await I.clickClearTrigger()
    await I.clickTrigger()
    await I.seeDayCellIsFocused(TODAY)

    await I.pressKey("PageDown")
    await I.seeDayCellIsFocused(NEXT_MONTH)

    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeDayCellIsFocused(TODAY)
  })

  test("opens on a typed date that can't be selected", async ({ page }) => {
    await page.goto("/date-picker/unavailable")

    await I.fillInput("06/07/2025")
    await I.pressKey("Tab")

    await I.clickTrigger()
    await I.seeDayCellIsFocused("2025-06-07")
  })
})
