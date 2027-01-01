import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / controlled open", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/open-control")
  })

  test("controlled open={false} wins over defaultOpen", async () => {
    await I.dontSeeContent()
  })
})
