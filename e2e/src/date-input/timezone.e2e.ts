import { DateInputModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DateInputModel

test.describe("date-input / timezone", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/timezone")
  })

  test("[timezone] timeZoneName segment renders with the zone abbreviation", async () => {
    await I.seeSegment("timeZoneName")
    await I.seeSegmentText("month", "2")
    await I.seeSegmentText("day", "3")
    await I.seeSegmentText("year", "2025")
    await I.seeSegmentText("hour", "8")
    await I.seeSegmentText("minute", "45")
    await I.seeSegmentText("dayPeriod", "AM")
    await I.seeSegmentText("timeZoneName", "PST")
  })

  test("[timezone] ArrowRight from dayPeriod focuses the read-only timeZoneName", async () => {
    await I.clickSegment("dayPeriod")
    await I.pressKey("ArrowRight")
    await I.seeSegmentIsFocused("timeZoneName")
  })

  test("[timezone] ArrowLeft from timeZoneName focuses dayPeriod", async () => {
    await I.clickSegment("timeZoneName")
    await I.pressKey("ArrowLeft")
    await I.seeSegmentIsFocused("dayPeriod")
  })

  test("[timezone] typing 'P' on dayPeriod advances focus to timeZoneName", async () => {
    await I.clickSegment("dayPeriod")
    await I.pressKey("p")
    await I.seeSegmentText("dayPeriod", "PM")
    await I.seeSegmentIsFocused("timeZoneName")
  })

  test("[timezone] hideTimeZone hides the timeZoneName segment", async ({ page }) => {
    await I.seeSegment("timeZoneName")
    await page.getByTestId("hide-tz").check()
    await I.dontSeeSegment("timeZoneName")
    await page.getByTestId("hide-tz").uncheck()
    await I.seeSegment("timeZoneName")
  })

  test("stepping the hour goes through the repeated hour when clocks go back", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("110220251245A")
    await I.clickSegment("hour")

    await I.pressKey("ArrowUp")
    await expect(page.locator(".date-output")).toContainText("1:45 AM PDT")

    await I.pressKey("ArrowUp")
    await expect(page.locator(".date-output")).toContainText("1:45 AM PST")

    await I.pressKey("ArrowUp")
    await expect(page.locator(".date-output")).toContainText("2:45 AM PST")
  })
})
