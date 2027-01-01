import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSubmitted = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toHaveText(`Submitted: ${value}`)

const submit = (page: Page) => page.getByRole("button", { name: "Book" }).click()

let I: DatePickerModel

test.describe("date-picker / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ page })
    await page.goto("/date-picker/form")
  })

  test("submits the default date", async ({ page }) => {
    await submit(page)
    await seeSubmitted(page, `{"arrival":"11/02/2026"}`)
  })

  test("submits a picked date", async ({ page }) => {
    await I.clickDayCell("2026-11-12")
    await I.seeInputValue("11/12/2026")

    await submit(page)
    await seeSubmitted(page, `{"arrival":"11/12/2026"}`)
  })

  test("submits a typed date without pressing Enter first", async ({ page }) => {
    await I.fillInput("12/24/2026")
    await submit(page)
    await seeSubmitted(page, `{"arrival":"12/24/2026"}`)
  })

  test("Enter submits the typed date", async ({ page }) => {
    await I.fillInput("12/4/2026")
    await I.pressKey("Enter")

    await I.seeInputValue("12/04/2026")
    await seeSubmitted(page, `{"arrival":"12/04/2026"}`)
  })

  test("Enter submits an emptied input", async ({ page }) => {
    await I.fillInput("")
    await I.pressKey("Enter")

    await seeSubmitted(page, "{}")
  })

  test("Enter doesn't submit text that isn't a date", async ({ page }) => {
    await I.fillInput("99/99")
    await I.pressKey("Enter")

    await I.seeInputValue("11/02/2026")
    await seeSubmitted(page, "-")
  })

  test("Enter on a day only picks it", async ({ page }) => {
    await I.focusDayCell("2026-11-02")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")

    await I.seeInputValue("11/03/2026")
    await seeSubmitted(page, "-")
  })

  test("reset brings back the default date and its month", async () => {
    await I.clickNextTrigger()
    await I.clickDayCell("2026-12-24")
    await I.seeInputValue("12/24/2026")

    await I.resetForm()
    await I.seeInputValue("11/02/2026")
    await I.seeDayCell("2026-11-02")
  })

  test("reset drops text that isn't a date", async () => {
    await I.fillInput("99/99")
    await I.resetForm()
    await I.seeInputValue("11/02/2026")
  })
})
