import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

// July 1 to September 30 2025
test.describe("date-picker / limits", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/min-max")

    await I.enterDate("09/29/2025")
    await I.clickTrigger()
    await I.seeDayCellIsFocused("2025-09-29")
  })

  test("arrow keys stop at max", async () => {
    await I.pressKey("ArrowRight")
    await I.seeDayCellIsFocused("2025-09-30")

    await I.pressKey("ArrowRight")
    await I.seeDayCellIsFocused("2025-09-30")
  })

  test("paging past max stops on max", async () => {
    await I.pressKey("PageDown")
    await I.seeDayCellIsFocused("2025-09-30")
  })

  test("the next button is disabled on the month holding max", async () => {
    await I.seeNextTriggerIsDisabled()
  })

  test("paging past min stops on min", async () => {
    await I.pressKey("Shift+PageUp")
    await I.seeDayCellIsFocused("2025-07-01")
  })
})
