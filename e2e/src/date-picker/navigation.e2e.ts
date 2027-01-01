import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

// November 2 2026 is selected
test.describe("date-picker / navigation", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/form")

    await I.focusDayCell("2026-11-02")
  })

  test("Page Down and Page Up move a month", async () => {
    await I.pressKey("PageDown")
    await I.seeDayCellIsFocused("2026-12-02")

    await I.pressKey("PageUp")
    await I.seeDayCellIsFocused("2026-11-02")
  })

  test("Shift+Page Down and Shift+Page Up move a year", async () => {
    await I.pressKey("Shift+PageDown")
    await I.seeDayCellIsFocused("2027-11-02")

    await I.pressKey("Shift+PageUp")
    await I.seeDayCellIsFocused("2026-11-02")
  })

  test("paging to a shorter month stops on its last day", async () => {
    await I.pressKey("PageUp")
    await I.pressKey("End")
    await I.seeDayCellIsFocused("2026-10-31")

    await I.pressKey("PageDown")
    await I.seeDayCellIsFocused("2026-11-30")
  })

  test("arrow keys carry on into the next month", async () => {
    await I.pressKey("End")
    await I.seeDayCellIsFocused("2026-11-30")

    await I.pressKey("ArrowRight")
    await I.seeDayCellIsFocused("2026-12-01")

    await I.pressKey("ArrowUp")
    await I.seeDayCellIsFocused("2026-11-24")
  })

  test("left and right swap in a right-to-left page", async ({ controls, ui }) => {
    await ui.clickControls()
    await controls.select("dir", "rtl")
    await I.focusDayCell("2026-11-02")

    await I.pressKey("ArrowLeft")
    await I.seeDayCellIsFocused("2026-11-03")

    await I.pressKey("ArrowRight")
    await I.seeDayCellIsFocused("2026-11-02")
  })
})
