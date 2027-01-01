import { DateInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

let I: DateInputModel

test.describe("date-input / read only", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/basic")
    await I.clickSegment("month")
    await I.type("12252024")
    await controls.bool("readOnly")
    await I.clickSegment("month")
  })

  test("takes focus but keys don't change the date", async ({ page }) => {
    await I.seeSegmentIsFocused("month")
    await I.pressKey("ArrowUp")
    await I.pressKey("Home")
    await I.type("5")
    await I.pressKey("Backspace")
    await seeSelectedValue(page, "12/25/2024")
  })

  test("pasting doesn't change the date", async ({ page }) => {
    await I.paste("2020-01-02")
    await I.pressKey("Tab")
    await seeSelectedValue(page, "12/25/2024")
  })

  test("ArrowRight and ArrowLeft move between segments", async () => {
    await I.pressKey("ArrowRight")
    await I.seeSegmentIsFocused("day")

    await I.pressKey("ArrowLeft")
    await I.seeSegmentIsFocused("month")
  })
})
