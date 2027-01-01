import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / clear trigger", () => {
  const year = new Date().getFullYear()

  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/basic")
  })

  test("clear trigger does not clear the value when readOnly", async ({ controls, ui }) => {
    await I.focusInput()
    await I.type(`02/15/${year}`)
    await I.pressKey("Enter")
    await I.seeInputValue(`02/15/${year}`)

    await ui.clickControls()
    await controls.bool("readOnly", true)
    await I.clickClearTrigger()

    await I.seeInputValue(`02/15/${year}`)
  })
})
