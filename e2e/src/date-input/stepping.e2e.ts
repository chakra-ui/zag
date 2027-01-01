import { DateInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

let I: DateInputModel

test.describe("date-input / stepping", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/basic")
    await I.clickSegment("month")
    await I.type("12312024")
  })

  test("the month wraps without changing the year", async ({ page }) => {
    await I.clickSegment("month")
    await I.pressKey("ArrowUp")
    await seeSelectedValue(page, "1/31/2024")

    await I.pressKey("ArrowDown")
    await seeSelectedValue(page, "12/31/2024")
  })

  test("the day wraps without changing the month", async ({ page }) => {
    await I.clickSegment("day")
    await I.pressKey("ArrowUp")
    await seeSelectedValue(page, "12/1/2024")

    await I.pressKey("ArrowDown")
    await seeSelectedValue(page, "12/31/2024")
  })

  test("stepping to a shorter month moves to its last day", async ({ page }) => {
    await I.clickSegment("month")
    await I.pressKey("ArrowDown")
    await seeSelectedValue(page, "11/30/2024")
  })

  test("PageUp and PageDown take bigger steps", async ({ page }) => {
    await I.clickSegment("month")
    await I.pressKey("PageDown")
    await seeSelectedValue(page, "10/31/2024")

    await I.clickSegment("day")
    await I.pressKey("PageDown")
    await seeSelectedValue(page, "10/24/2024")

    await I.pressKey("PageUp")
    await seeSelectedValue(page, "10/31/2024")

    await I.clickSegment("year")
    await I.pressKey("PageUp")
    await seeSelectedValue(page, "10/31/2025")

    await I.pressKey("PageUp")
    await seeSelectedValue(page, "10/31/2030")
  })
})
