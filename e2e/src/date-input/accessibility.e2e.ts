import { DateInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DateInputModel

test.describe("date-input / accessibility", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/basic")
  })

  test("has no violations while typing", async () => {
    await I.clickSegment("month")
    await I.type("1")
    await I.checkAccessibility()
  })

  test("has no violations when disabled", async ({ controls }) => {
    await controls.bool("disabled")
    await I.checkAccessibility()
  })

  test("has no violations when read-only", async ({ controls }) => {
    await controls.bool("readOnly")
    await I.checkAccessibility()
  })

  test("a segment says its value and range", async () => {
    await I.seeSegmentRange("month", { min: 1, max: 12 })
    await I.seeSegmentIsPlaceholder("month")
    await I.seeSegmentValueText("month", "mm")

    await I.clickSegment("month")
    await I.type("11")
    await I.seeSegmentValue("month", 11)
    await I.seeSegmentValueText("month", "11")
  })
})
