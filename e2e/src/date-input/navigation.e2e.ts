import { DateInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DateInputModel

test.describe("date-input / navigation", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/basic")
  })

  test("Tab moves through the segments, then out", async () => {
    await I.focusSegment("month")
    await I.pressKey("Tab")
    await I.seeSegmentIsFocused("day")

    await I.pressKey("Tab")
    await I.seeSegmentIsFocused("year")

    await I.pressKey("Tab")
    await I.dontSeeControlIsFocused()

    await I.pressKey("Shift+Tab")
    await I.seeSegmentIsFocused("year")
  })

  test("arrow keys follow the reading direction", async ({ controls, ui }) => {
    await ui.clickControls()
    await controls.select("dir", "rtl")
    await I.clickSegment("month")
    await I.pressKey("ArrowLeft")
    await I.seeSegmentIsFocused("day")

    await I.pressKey("ArrowRight")
    await I.seeSegmentIsFocused("month")
  })

  test("typing fills the segments in order from right to left", async ({ controls, ui }) => {
    await ui.clickControls()
    await controls.select("dir", "rtl")
    await I.clickSegment("month")
    await I.type("12")
    await I.seeSegmentIsFocused("day")
  })

  test("clicking the label focuses the first segment", async () => {
    await I.clickLabel()
    await I.seeSegmentIsFocused("month")
  })

  test("clicking the label of a partly filled date focuses the first segment", async () => {
    await I.clickSegment("month")
    await I.type("12")
    await I.clickLabel()
    await I.seeSegmentIsFocused("month")
  })

  test("the first segment follows the locale", async ({ controls, ui }) => {
    await ui.clickControls()
    await controls.select("locale", "en-GB")
    await I.clickLabel()
    await I.seeSegmentIsFocused("day")
  })

  test("a disabled date can't be focused or changed", async ({ controls }) => {
    await controls.bool("disabled")
    await I.clickLabel({ force: true })
    await I.clickSegment("month", { force: true })
    await I.type("5")
    await I.dontSeeSegmentIsFocused("month")
    await I.seeSegmentIsPlaceholder("month")
  })
})
