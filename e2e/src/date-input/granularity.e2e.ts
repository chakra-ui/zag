import { DateInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DateInputModel

test.describe("date-input [granularity cycle]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/basic")
  })

  test("[granularity] switching to hour granularity allows ArrowUp to initialise hour segment", async ({
    controls,
    ui,
  }) => {
    await ui.clickControls()
    await controls.select("granularity", "hour")

    // First ArrowUp on an empty hour segment must initialise it from the placeholder
    await I.clickSegment("hour")
    await I.seeSegmentIsPlaceholder("hour")
    await I.pressKey("ArrowUp")
    await I.dontSeeSegmentIsPlaceholder("hour")
  })

  test("[granularity] switching to minute granularity allows ArrowUp to initialise minute segment", async ({
    controls,
    ui,
  }) => {
    await ui.clickControls()
    await controls.select("granularity", "minute")

    await I.clickSegment("minute")
    await I.seeSegmentIsPlaceholder("minute")
    await I.pressKey("ArrowUp")
    await I.dontSeeSegmentIsPlaceholder("minute")
  })

  test("[granularity] switching to hour granularity allows ArrowDown to initialise hour segment", async ({
    controls,
    ui,
  }) => {
    await ui.clickControls()
    await controls.select("granularity", "hour")

    await I.clickSegment("hour")
    await I.seeSegmentIsPlaceholder("hour")
    await I.pressKey("ArrowDown")
    await I.dontSeeSegmentIsPlaceholder("hour")
  })

  test("[granularity] typing 'P' on dayPeriod sets PM", async ({ controls, ui }) => {
    await ui.clickControls()
    await controls.select("granularity", "minute")

    await I.clickSegment("dayPeriod")
    await I.seeSegmentText("dayPeriod", "AM")
    await I.pressKey("p")
    await I.seeSegmentText("dayPeriod", "PM")
  })

  test("[granularity] typing 'A' on dayPeriod sets AM", async ({ controls, ui }) => {
    await ui.clickControls()
    await controls.select("granularity", "minute")

    await I.clickSegment("dayPeriod")
    await I.pressKey("p")
    await I.seeSegmentText("dayPeriod", "PM")
    await I.pressKey("a")
    await I.seeSegmentText("dayPeriod", "AM")
  })

  test("[granularity] switching to minute granularity allows ArrowUp/ArrowDown to toggle dayPeriod", async ({
    controls,
    ui,
  }) => {
    await ui.clickControls()
    await controls.select("granularity", "minute")

    await I.clickSegment("dayPeriod")
    await I.seeSegmentText("dayPeriod", "AM")
    await I.pressKey("ArrowUp")
    await I.seeSegmentText("dayPeriod", "PM")
    await I.pressKey("ArrowDown")
    await I.seeSegmentText("dayPeriod", "AM")
  })

  test("[hourCycle=12] dayPeriod segment renders and toggles", async ({ controls, ui }) => {
    await ui.clickControls()
    await controls.select("granularity", "minute")
    await controls.select("hourCycle", "12")

    await I.clickSegment("dayPeriod")
    await I.seeSegmentText("dayPeriod", "AM")
    await I.pressKey("ArrowUp")
    await I.seeSegmentText("dayPeriod", "PM")
  })

  test("[hourCycle=24] no dayPeriod segment renders; hour cycles 0-23", async ({ controls, ui }) => {
    await ui.clickControls()
    await controls.select("granularity", "minute")
    await controls.select("hourCycle", "24")

    await I.dontSeeSegment("dayPeriod")

    await I.clickSegment("hour")
    await I.seeSegmentIsPlaceholder("hour")
    await I.pressKey("ArrowUp")
    await I.dontSeeSegmentIsPlaceholder("hour")
  })

  test("[hourCycle] switching 12 → 24 → 12 preserves hour and re-shows dayPeriod", async ({ controls, ui }) => {
    await ui.clickControls()
    await controls.select("granularity", "minute")
    await controls.select("hourCycle", "12")

    // type 09:30 PM
    await I.clickSegment("hour")
    await I.type("09")
    await I.type("30")
    await I.clickSegment("dayPeriod")
    await I.pressKey("ArrowUp")
    await I.seeSegmentText("dayPeriod", "PM")
    await I.seeSegmentText("hour", "9")

    // switch to 24h: dayPeriod removed, hour becomes 21
    await controls.select("hourCycle", "24")
    await I.dontSeeSegment("dayPeriod")
    await I.seeSegmentText("hour", "21")

    // switch back to 12h: dayPeriod re-appears as PM, hour becomes 9
    await controls.select("hourCycle", "12")
    await I.seeSegmentText("dayPeriod", "PM")
    await I.seeSegmentText("hour", "9")
  })
})
