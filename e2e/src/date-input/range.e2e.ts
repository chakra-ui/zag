import { DateInputModel } from "@zag-js/testing/playwright"
import { test, expect, type Page } from "../../_test"

const output = (page: Page) => page.locator(".date-output")

const seeSelectedValue = (page: Page, value: string) => expect(output(page)).toContainText(`Selected: ${value || "-"}`)

let I: DateInputModel

test.describe("date-input / range", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/range")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("[input] can enter a start date", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("01")
    await I.type("15")
    await I.type("2025")
    await seeSelectedValue(page, "1/15/2025")
  })

  test("[input] completing start date moves focus to end date, backspace returns focus to start date", async () => {
    await I.clickSegment("month")
    await I.type("01")
    await I.type("15")
    await I.type("2025")
    await I.seeSegmentIsFocused("month", { index: 1 })
    // Backspace on empty end date segment moves back to start date year
    await I.pressKey("Backspace")
    await I.seeSegmentIsFocused("year", { index: 0 })
  })

  test("[issue] backspacing end date should not leave partial values in end date segments", async () => {
    await I.clickSegment("month")
    await I.type("11")
    await I.type("11")
    await I.type("1111")
    await I.seeSegmentIsFocused("month", { index: 1 })

    await I.type("11")
    await I.type("11")
    await I.type("1111")

    // delete year
    await I.pressKey("Backspace", 5)

    // delete days
    await I.pressKey("Backspace", 3)

    // delete month
    await I.pressKey("Backspace", 3)

    // delete last number of the first input year
    await I.pressKey("Backspace")

    // second segment month and day and year should not have 11/11/1 value
    await I.seeSegmentIsPlaceholder("month", { index: 1 })
    await I.seeSegmentIsPlaceholder("day", { index: 1 })
    await I.seeSegmentIsPlaceholder("year", { index: 1 })
  })

  test("[focus] focusing start date group marks only group 0 with data-focus", async () => {
    await I.clickSegment("month")
    await I.seeSegmentGroupIsFocused({ index: 0 })
    await I.dontSeeSegmentGroupIsFocused({ index: 1 })
  })

  test("[focus] focusing end date group marks only group 1 with data-focus", async () => {
    await I.clickSegment("month")
    await I.type("01")
    await I.type("15")
    await I.type("2025")
    await I.seeSegmentIsFocused("month", { index: 1 })
    await I.seeSegmentGroupIsFocused({ index: 1 })
    await I.dontSeeSegmentGroupIsFocused({ index: 0 })
  })

  test("[focus] blurring range input removes data-focus from all groups", async () => {
    await I.clickSegment("month")
    await I.seeSegmentGroupIsFocused({ index: 0 })
    await I.clickOutside()
    await I.dontSeeSegmentGroupIsFocused({ index: 0 })
    await I.dontSeeSegmentGroupIsFocused({ index: 1 })
  })

  test("[keyboard] ArrowRight on last start segment moves focus to first end segment", async () => {
    await I.clickSegment("year")
    await I.seeSegmentIsFocused("year", { index: 0 })
    await I.pressKey("ArrowRight")
    await I.seeSegmentIsFocused("month", { index: 1 })
  })

  test("clearing the start date keeps the end date", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("0115202502202025")
    await seeSelectedValue(page, "1/15/2025 - 2/20/2025")

    await I.clickSegment("year")
    await I.pressKey("Backspace", 4)
    await I.clickSegment("day")
    await I.pressKey("Backspace", 2)
    await I.clickSegment("month")
    await I.pressKey("Backspace")

    await I.seeSegmentIsPlaceholder("month")
    await I.seeSegmentText("month", "2", { index: 1 })
    await seeSelectedValue(page, "- 2/20/2025")
  })

  test("the end date can be typed first", async ({ page }) => {
    await I.clickSegment("month", { index: 1 })
    await I.type("02202025")
    await seeSelectedValue(page, "- 2/20/2025")

    await I.clickSegment("month")
    await I.type("01152025")
    await seeSelectedValue(page, "1/15/2025 - 2/20/2025")
  })

  test("completing the start date keeps a partly typed end date", async ({ page }) => {
    await I.clickSegment("month", { index: 1 })
    await I.type("0220")
    await I.clickSegment("month")
    await I.type("01152025")
    await seeSelectedValue(page, "1/15/2025")
    await I.seeSegmentText("month", "2", { index: 1 })
    await I.seeSegmentText("day", "20", { index: 1 })
  })
})
