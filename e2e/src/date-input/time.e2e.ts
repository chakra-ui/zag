import { DateInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DateInputModel

test.describe("date-input / time", () => {
  test.beforeEach(async ({ page, controls, ui }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/basic")
    await ui.clickControls()
    await controls.select("granularity", "minute")
  })

  test("an empty field switched to 24 hours takes 00", async ({ controls }) => {
    await controls.select("hourCycle", "24")
    await I.clickSegment("hour")
    await I.type("00")
    await I.seeSegmentText("hour", "00")
    await I.seeSegmentIsFocused("minute")

    await I.type("00")
    await I.seeSegmentText("minute", "00")
  })

  test("the hour wraps on a 24-hour clock", async ({ controls }) => {
    await controls.select("hourCycle", "24")
    await I.clickSegment("hour")
    await I.type("23")
    await I.clickSegment("hour")
    await I.pressKey("ArrowUp")
    await I.seeSegmentText("hour", "00")

    await I.pressKey("End")
    await I.seeSegmentText("hour", "23")
  })

  test("a 12-hour clock doesn't take 0 or 13", async () => {
    await I.clickSegment("hour")
    await I.type("00")
    await I.seeSegmentIsPlaceholder("hour")
    await I.seeSegmentIsFocused("hour")

    await I.type("13")
    await I.seeSegmentText("hour", "3")
  })

  test("typing or stepping the hour keeps PM", async () => {
    await I.clickSegment("dayPeriod")
    await I.type("p")
    await I.clickSegment("hour")
    await I.type("11")
    await I.seeSegmentText("dayPeriod", "PM")

    await I.clickSegment("hour")
    await I.pressKey("ArrowUp")
    await I.seeSegmentText("hour", "12")
    await I.seeSegmentText("dayPeriod", "PM")
  })

  test("PageUp moves the minute to the next quarter", async () => {
    await I.clickSegment("minute")
    await I.type("07")
    await I.clickSegment("minute")
    await I.pressKey("PageUp")
    await I.seeSegmentText("minute", "15")

    await I.pressKey("End")
    await I.seeSegmentText("minute", "59")

    await I.pressKey("ArrowUp")
    await I.seeSegmentText("minute", "00")
  })
})
