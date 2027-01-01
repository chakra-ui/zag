import { DateInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DateInputModel

test.describe("date-input / hour cycle", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/hour-cycle")
  })

  test("[hour-cycle] hourCycle=24 forces 24-hour time regardless of locale", async () => {
    await I.dontSeeSegment("dayPeriod")
    await I.clickSegment("hour")
    await I.pressKey("ArrowUp")
    // h23 hour cycle starts at 0, so first ArrowUp lands on a 0-23 value (placeholder).
    await I.dontSeeSegmentIsPlaceholder("hour")
  })
})
