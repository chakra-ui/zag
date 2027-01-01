import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / open key", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/basic")
  })

  test("Alt + ArrowDown opens the calendar on the selected day", async () => {
    await I.enterDate("11/12/2026")
    await I.focusInput()
    await I.pressKey("Alt+ArrowDown")

    await I.seeContent()
    await I.seeDayCellIsFocused("2026-11-12")
  })

  test("Alt + ArrowDown opens on the date just typed", async () => {
    await I.enterDate("11/12/2026")
    await I.fillInput("12/24/2026")
    await I.pressKey("Alt+ArrowDown")

    await I.seeDayCellIsFocused("2026-12-24")
    await I.seeInputValue("12/24/2026")
  })

  test("ArrowDown alone leaves the calendar closed", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.dontSeeContent()
  })

  test("Alt + ArrowDown moves into a calendar the input click opened", async ({ controls }) => {
    await controls.bool("openOnClick")
    await I.enterDate("11/12/2026")
    await I.clickInput()
    await I.seeContent()

    await I.pressKey("Alt+ArrowDown")
    await I.seeDayCellIsFocused("2026-11-12")
  })
})
