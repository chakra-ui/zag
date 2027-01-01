import { DateInputModel } from "@zag-js/testing/playwright"
import { test, expect, type Page } from "../../_test"

const openCalendarTrigger = (page: Page) => page.getByRole("button", { name: "Open calendar" })

let I: DateInputModel

test.describe("date-input [focus tab]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.clock.install()
    await page.goto("/date-picker/date-input-date-picker")
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("[focus] Tab after typing keeps focus outside the input", async ({ page }) => {
    const trigger = openCalendarTrigger(page)

    await I.clickSegment("month")
    await page.keyboard.type("01", { delay: 0 })
    await I.seeSegmentIsFocused("day")
    await I.pressKey("Tab", 2)
    await expect(trigger).toBeFocused()

    await page.clock.runFor(16)
    await expect(trigger).toBeFocused()
  })
})

test.describe("date-input [with date picker]", () => {
  test("[calendar] the month heading keeps the day grid", async ({ page }) => {
    await page.goto("/date-picker/date-input-date-picker")
    await openCalendarTrigger(page).click()
    await expect(page.getByRole("grid")).toBeVisible()
    await expect(page.locator("[data-date-picker-view-trigger]")).toBeDisabled()
  })
})
