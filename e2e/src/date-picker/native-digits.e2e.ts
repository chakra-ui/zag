import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / native digits", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    // custom-calendar example uses locale "fa-IR" (Persian numerals)
    await page.goto("/date-picker/custom-calendar")
  })

  test("accepts the locale's native numerals typed into the input", async () => {
    // Regression test for issue #3165 (non-ASCII numbering systems were rejected)
    await I.focusInput()
    await I.type("۱۴۰۳") // Persian digits
    await expect.poll(() => I.grabInputValue()).toMatch(/[۰-۹]/)
  })
})
