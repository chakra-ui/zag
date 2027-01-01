import { DateInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { clickOutside } from "../../_utils"

const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

let I: DateInputModel

test.describe("date-input / typing", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/basic")
  })

  test("a separator finishes a segment that could take another digit", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("1/")
    await I.seeSegmentIsFocused("day")

    await I.type("5/")
    await I.seeSegmentIsFocused("year")

    await I.type("2024")
    await seeSelectedValue(page, "1/5/2024")
  })

  test("a separator after a finished segment doesn't skip the next one", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("12/25/2024")
    await seeSelectedValue(page, "12/25/2024")
  })

  test("a separator does nothing before a digit is typed", async () => {
    await I.clickSegment("month")
    await I.type("/")
    await I.seeSegmentIsFocused("month")

    await I.type("0/")
    await I.seeSegmentIsFocused("month")
  })

  test("separators work over a filled date", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("11022026")

    await I.clickSegment("month")
    await I.type("1/5/2027")
    await seeSelectedValue(page, "1/5/2027")
  })

  test("the locale's own separator works", async ({ page, controls, ui }) => {
    await ui.clickControls()
    await controls.select("locale", "de-DE")
    await I.clickSegment("day")
    await I.type("1.5.2024")
    await seeSelectedValue(page, "1.5.2024")
  })

  test("a zero waits for the next digit", async () => {
    await I.clickSegment("month")
    await I.type("0")
    await I.seeSegmentIsFocused("month")

    await I.type("4")
    await I.seeSegmentText("month", "4")
    await I.seeSegmentIsFocused("day")
  })

  test("zeros alone leave the month empty", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("00")
    await I.seeSegmentIsPlaceholder("month")
    await I.seeSegmentIsFocused("month")

    await I.type("0")
    await clickOutside(page)
    await I.seeSegmentIsPlaceholder("month")
  })

  test("a day past the end of the month becomes its last day", async ({ page }) => {
    await I.clickSegment("day")
    await I.type("31")
    await I.clickSegment("month")
    await I.type("02")
    await I.seeSegmentText("day", "31")

    await I.clickSegment("year")
    await I.type("2023")
    await seeSelectedValue(page, "2/28/2023")
  })

  test("February 29 stays while its leap year is typed", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("0229")
    await I.seeSegmentText("day", "29")

    await I.type("2028")
    await seeSelectedValue(page, "2/29/2028")
  })

  test("a fifth digit starts the year over", async () => {
    await I.clickSegment("year")
    await I.type("20245")
    await I.seeSegmentText("year", "5")
  })

  test("a day is kept while a month that has it is typed", async ({ page, controls, ui }) => {
    await ui.clickControls()
    await controls.select("locale", "en-GB")
    await I.clickSegment("day")
    await I.type("15022024")
    await seeSelectedValue(page, "15/02/2024")

    await I.clickSegment("day")
    await I.type("31")
    await I.seeSegmentText("day", "31")

    await I.type("01")
    await seeSelectedValue(page, "31/01/2024")
  })

  test("leaving the field shows the day that was kept", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("02282023")
    await I.clickSegment("day")
    await I.type("31")
    await seeSelectedValue(page, "2/28/2023")

    await clickOutside(page)
    await I.seeSegmentText("day", "28")
  })
})
