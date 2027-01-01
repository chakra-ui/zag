import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / invalid text", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/basic")
  })

  test("leaving the input empties it when nothing is selected", async () => {
    await I.fillInput("99/99")
    await I.clickOutside()

    await I.seeInputValue("")
  })

  test("Enter empties the input when nothing is selected", async () => {
    await I.fillInput("99/99")
    await I.pressKey("Enter")

    await I.seeInputValue("")
  })

  test("leaving the input puts the selected date back, not the last one typed", async () => {
    await I.enterDate("11/12/2026")
    await I.fillInput("12/24/2026")
    await I.fillInput("99/99")
    await I.clickOutside()

    await I.seeInputValue("11/12/2026")
  })

  test("Enter puts the selected date back, not the last one typed", async () => {
    await I.enterDate("11/12/2026")
    await I.fillInput("12/24/2026")
    await I.fillInput("99/99")
    await I.pressKey("Enter")

    await I.seeInputValue("11/12/2026")
  })
})
