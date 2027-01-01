import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

const paste = async (page: Page, text: string) => {
  await page.evaluate((text) => navigator.clipboard.writeText(text), text)
  await page.keyboard.press("ControlOrMeta+V")
}

let I: DatePickerModel

test.describe("date-picker / pasting", () => {
  // Behind UTC, where midnight UTC is still the day before
  test.use({ timezoneId: "America/New_York", permissions: ["clipboard-read", "clipboard-write"] })

  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/basic")
    await I.focusInput()
  })

  test("an ISO date selects that day on blur", async ({ page }) => {
    await paste(page, "2024-01-15")
    await I.seeInputValue("2024-01-15")
    await I.pressKey("Tab")
    await I.seeInputValue("01/15/2024")
    await seeSelectedValue(page, "01/15/2024")
  })

  test("an ISO date selects that day on Enter", async ({ page }) => {
    await paste(page, "2024-01-15")
    await I.pressKey("Enter")
    await seeSelectedValue(page, "01/15/2024")
  })

  test("a date with a month name selects that day", async ({ page }) => {
    await paste(page, "Jan 15, 2024")
    await I.pressKey("Tab")
    await seeSelectedValue(page, "01/15/2024")
  })
})
