import { DateInputModel } from "@zag-js/testing/playwright"
import { test, expect, type Page } from "../../_test"

const output = (page: Page) => page.locator(".date-output")

const seeSelectedValue = (page: Page, value: string) => expect(output(page)).toContainText(`Selected: ${value || "-"}`)

let I: DateInputModel

test.describe("date-input / min and max", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/min-max")
  })

  test("[min/max] typing a full date within range sets the value correctly", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("02")
    await I.type("22")
    await I.type("2025")
    await I.seeSegmentText("month", "2")
    await I.seeSegmentText("day", "22")
    await I.seeSegmentText("year", "2025")
    await seeSelectedValue(page, "2/22/2025")
  })

  test("[min/max] typing year digit-by-digit does not reset month and day", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("2")
    await I.seeSegmentIsFocused("day")
    await I.seeSegmentText("month", "2")

    await I.type("22")
    await I.seeSegmentIsFocused("year")
    await I.seeSegmentText("day", "22")

    await I.type("2")
    await I.seeSegmentText("month", "2")
    await I.seeSegmentText("day", "22")

    await I.type("0")
    await I.seeSegmentText("month", "2")
    await I.seeSegmentText("day", "22")

    await I.type("0")
    await I.seeSegmentText("month", "2")
    await I.seeSegmentText("day", "22")

    await I.type("0")
    await I.seeSegmentText("month", "2")
    await I.seeSegmentText("day", "22")
    await I.seeSegmentText("year", "2000")
    await seeSelectedValue(page, "2/22/2000")
  })

  test("[min/max] partial year entry does not disrupt other segments on blur", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("2")
    await I.seeSegmentIsFocused("day")
    await I.type("22")
    await I.seeSegmentIsFocused("year")
    await I.type("2")

    await I.clickOutside()
    await seeSelectedValue(page, "2/22/2000")
  })

  test("[min/max] backspace during partial year entry does not reset other segments", async () => {
    await I.clickSegment("month")
    await I.type("2")
    await I.seeSegmentIsFocused("day")
    await I.type("22")
    await I.seeSegmentIsFocused("year")
    await I.type("20")
    await I.seeSegmentText("month", "2")
    await I.seeSegmentText("day", "22")

    await I.pressKey("Backspace")
    await I.seeSegmentText("month", "2")
    await I.seeSegmentText("day", "22")
  })

  test("[min/max] typing a date below min is unclamped during edit, segment-clamped on blur", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("06")
    await I.type("15")
    await I.type("1999")
    await seeSelectedValue(page, "6/15/1999")

    await I.clickOutside()
    await seeSelectedValue(page, "6/15/2000")
  })

  test("[min/max] typing a date above max is unclamped during edit, segment-clamped on blur", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("06")
    await I.type("15")
    await I.type("2031")
    await seeSelectedValue(page, "6/15/2031")

    await I.clickOutside()
    await seeSelectedValue(page, "6/15/2030")
  })

  test("[min/max] backspace on completed year does not reset month/day", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("12")
    await I.type("15")
    await I.type("2010")
    await seeSelectedValue(page, "12/15/2010")

    await I.pressKey("Backspace")
    await I.seeSegmentText("year", "201")
    await I.seeSegmentText("month", "12")
    await I.seeSegmentText("day", "15")
  })

  test("[min/max] backspace then retype extends the partial value (does not start fresh)", async () => {
    await I.clickSegment("month")
    await I.type("12")
    await I.type("15")
    await I.type("1990")
    await I.seeSegmentText("year", "1990")

    await I.pressKey("Backspace")
    await I.type("5")
    await I.seeSegmentText("year", "1995")
  })

  test("[min/max] arrow-down on year at boundary does not reset month/day", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("02")
    await I.type("22")
    await I.type("2000")
    await seeSelectedValue(page, "2/22/2000")

    await I.clickSegment("year")
    await I.pressKey("ArrowDown")
    await I.seeSegmentText("year", "1999")
    await I.seeSegmentText("month", "2")
    await I.seeSegmentText("day", "22")

    await I.clickOutside()
    await seeSelectedValue(page, "2/22/2000")
  })
})
