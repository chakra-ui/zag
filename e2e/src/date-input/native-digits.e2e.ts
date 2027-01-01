import { DateInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

let I: DateInputModel

test.describe("date-input / native digits", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/custom-calendar")
  })

  test("typing the locale's digits fills the date", async ({ page }) => {
    await I.clickSegment("year")
    await I.type("۱۴۰۴")
    await I.seeSegmentIsFocused("month")

    await I.type("۰۵")
    await I.seeSegmentIsFocused("day")

    await I.type("۱۲")
    await seeSelectedValue(page, "۱۴۰۴/۵/۱۲")
  })

  test("Backspace removes one of the locale's digits", async () => {
    await I.clickSegment("day")
    await I.type("12")
    await I.seeSegmentText("day", "۱۲")

    await I.pressKey("Backspace")
    await I.seeSegmentText("day", "۱")

    await I.pressKey("ArrowUp")
    await I.seeSegmentText("day", "۲")
  })

  test("pasting converts the date to the field's calendar", async ({ page }) => {
    await I.clickSegment("year")
    await I.paste("2025-08-03")
    await seeSelectedValue(page, "۱۴۰۴/۵/۱۲")
  })

  test("pasting takes a date in the field's calendar and digits", async ({ page }) => {
    await I.clickSegment("year")
    await I.paste("۱۴۰۴/۵/۱۲")
    await seeSelectedValue(page, "۱۴۰۴/۵/۱۲")
  })
})
