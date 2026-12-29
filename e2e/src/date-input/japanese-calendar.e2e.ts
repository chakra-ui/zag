import { DateInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DateInputModel

test.describe("date-input [japanese calendar]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/japanese-calendar")
  })

  test("[input] typing 'h' in the era segment should switch to Heisei", async () => {
    await I.seeSegmentText("era", "R")

    await I.clickSegment("era")
    await I.type("h")
    await I.seeSegmentText("era", "H")
    await I.seeSegmentIsFocused("era")
  })
})
