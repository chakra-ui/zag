import { DateInputModel } from "@zag-js/testing/playwright"
import { test, expect, type Page } from "../../_test"
import { delayFrames } from "../../_utils"

const output = (page: Page) => page.locator(".date-output")

const seeSelectedValue = (page: Page, value: string) => expect(output(page)).toContainText(`Selected: ${value || "-"}`)

let I: DateInputModel

test.describe("date-input / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/controlled-refused")
  })

  test("leaving a refused date shows the kept one", async ({ page }) => {
    await I.focusSegment("month")
    await I.type("12")
    await I.seeSegmentText("month", "12")

    await I.clickOutside()

    await I.seeSegmentText("month", "6")
    await seeSelectedValue(page, "6/15/2025")
  })

  test("a refused step on the way to an accepted date isn't undone", async ({ page }) => {
    await I.focusSegment("month")
    await I.pressKey("ArrowDown", 6)
    await I.seeSegmentText("month", "12")

    await I.pressKey("ArrowDown")

    await I.seeSegmentText("month", "11")
    await seeSelectedValue(page, "11/15/2025")
  })

  test("late frames: coming back keeps the date being edited", async ({ page, ui }) => {
    await I.focusSegment("month")
    await I.type("12")

    await delayFrames(page, 300)

    await I.clickOutside()
    await I.focusSegment("month")
    await I.pressKey("ArrowDown")
    await I.pressKey("ArrowUp")

    await ui.afterNextPaint()
    await I.seeSegmentText("month", "12")
  })
})
