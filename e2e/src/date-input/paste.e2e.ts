import { DateInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

let I: DateInputModel

test.describe("date-input / paste", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/basic")
  })

  test("pasting an ISO date fills every segment", async ({ page }) => {
    await I.clickSegment("month")
    await I.paste("2024-06-15")
    await seeSelectedValue(page, "6/15/2024")
  })

  test("pasting a date the way the locale writes it fills every segment", async ({ page, controls, ui }) => {
    await I.clickSegment("month")
    await I.paste("12/25/2024")
    await seeSelectedValue(page, "12/25/2024")

    await ui.clickControls()
    await controls.select("locale", "de-DE")
    await I.clickSegment("day")
    await I.paste("05.11.2025")
    await seeSelectedValue(page, "5.11.2025")
  })

  test("pasting part of a date or a day that doesn't exist changes nothing", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("12252024")
    await I.clickSegment("month")

    await I.paste("5")
    await I.paste("1/5")
    await I.paste("Room 12")
    await I.paste("2/30/2024")
    await I.pressKey("Tab")
    await seeSelectedValue(page, "12/25/2024")
  })

  test("pasting other text changes nothing", async ({ page }) => {
    await I.clickSegment("month")
    await I.paste("not-a-date")
    await seeSelectedValue(page, "-")
    await I.seeSegmentIsPlaceholder("month")
    await I.seeSegmentIsPlaceholder("day")
    await I.seeSegmentIsPlaceholder("year")
  })

  test("pasting a date keeps the time", async ({ page, controls, ui }) => {
    await ui.clickControls()
    await controls.select("granularity", "minute")
    await I.clickSegment("month")
    await I.type("122520241030P")
    await seeSelectedValue(page, "12/25/2024, 10:30 PM")

    await I.clickSegment("month")
    await I.paste("2020-01-02")
    await seeSelectedValue(page, "1/2/2020, 10:30 PM")
  })

  test("pasting a date leaves an empty time to fill in", async ({ page, controls, ui }) => {
    await ui.clickControls()
    await controls.select("granularity", "minute")
    await I.clickSegment("month")
    await I.paste("2020-01-02")
    await I.seeSegmentText("year", "2020")
    await I.seeSegmentIsPlaceholder("hour")
    await seeSelectedValue(page, "-")
  })
})
