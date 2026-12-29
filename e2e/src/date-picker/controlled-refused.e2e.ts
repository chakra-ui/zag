import { DatePickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DatePickerModel

test.describe("date-picker / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ page })
    await page.goto("/date-picker/controlled-refused")
  })

  test("a refused date empties the input when nothing was selected", async () => {
    await I.fillInput("02/03/2024")
    await I.pressKey("Enter")

    await I.seeInputValue("")
  })

  test("a refused date goes back to the kept one on blur", async () => {
    await I.fillInput("02/03/2025")
    await I.clickOutside()
    await I.seeInputValue("02/03/2025")

    await I.fillInput("02/03/2024")
    await I.clickOutside()

    await I.seeInputValue("02/03/2025")
  })

  test("a refused clear shows the kept date again on blur", async () => {
    await I.fillInput("02/03/2025")
    await I.clickOutside()
    await I.fillInput("")
    await I.clickOutside()

    await I.seeInputValue("02/03/2025")
  })
})
