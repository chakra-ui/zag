import { DateInputModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DateInputModel

test.describe("date-input / unavailable dates", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/unavailable")
  })

  test("stepping to an unavailable date marks the field invalid", async () => {
    await I.dontSeeSegmentIsInvalid("day")

    await I.clickSegment("day")
    await I.pressKey("ArrowUp")
    await I.seeSegmentText("day", "7")
    await I.seeSegmentIsInvalid("day")

    await I.pressKey("ArrowDown")
    await I.dontSeeSegmentIsInvalid("day")
  })

  test("typing an unavailable date keeps it and marks the field invalid", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("11082026")
    await expect(page.locator(".date-output")).toContainText("Selected: 11/8/2026")
    await I.seeSegmentIsInvalid("month")
  })

  test("has no accessibility violations when invalid", async () => {
    await I.clickSegment("day")
    await I.pressKey("ArrowUp")
    await I.checkAccessibility()
  })
})
