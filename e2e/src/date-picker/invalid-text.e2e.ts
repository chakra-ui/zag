import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const getPicker = (page: Page, label: string) =>
  new DatePickerModel({ locator: page.locator("form > div").filter({ hasText: label }) })

const seeDescription = (page: Page, label: string, description: string | RegExp) =>
  expect(page.getByRole("textbox", { name: label })).toHaveAccessibleDescription(description)

const seeSubmitted = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toHaveText(`Submitted: ${value}`)

let I: DatePickerModel

test.describe("date-picker / invalid text", () => {
  test.beforeEach(async ({ page }) => {
    I = getPicker(page, "Arrival")
    await page.goto("/date-picker/typed-dates")
  })

  test("leaving the input keeps the text and says how to fix it", async ({ page }) => {
    await I.fillInput("99/99")
    await I.dontSeeInputIsInvalid()

    await I.pressKey("Tab")
    await I.seeInputValue("99/99")
    await I.seeInputIsInvalid()
    await seeDescription(page, "Arrival", /Enter a valid date, like 12\/31\//)
  })

  test("Enter says which limit the date is past and doesn't submit", async ({ page }) => {
    await I.fillInput("12/25/2026")
    await I.pressKey("Enter")
    await seeDescription(page, "Arrival", /Enter 12\/18\/2026 or an earlier date/)
    await seeSubmitted(page, "-")
  })

  test("fixing the text clears the error and submits ISO", async ({ page }) => {
    await I.fillInput("11/07/2026")
    await I.pressKey("Enter")
    await seeDescription(page, "Arrival", /This date isn't available/)

    await I.fillInput("11/09/2026")
    await I.dontSeeInputIsInvalid()
    await I.pressKey("Enter")
    await seeSubmitted(page, '{"arrival":"2026-11-09"}')
  })

  test("only the wrong input of a range is marked", async ({ page }) => {
    I = getPicker(page, "Check-in")
    await I.fillInput("99/99")
    await I.fillInput("11/20/2026", { index: 1 })
    await I.pressKey("Tab")
    await I.seeInputValue("99/99")
    await I.seeInputIsInvalid()
    await I.seeInputValue("11/20/2026", { index: 1 })
    await I.dontSeeInputIsInvalid({ index: 1 })
  })

  test("reset drops the text and the error", async ({ page }) => {
    await I.fillInput("99/99")
    await I.pressKey("Tab")
    await I.seeInputIsInvalid()

    await page.getByRole("button", { name: "Reset" }).click()
    await I.seeInputValue("")
    await I.dontSeeInputIsInvalid()
  })

  test("picking a day replaces the text", async () => {
    await I.fillInput("99/99")
    await I.pressKey("Alt+ArrowDown")
    await I.seeInputIsInvalid()

    await I.clickDayCell("2026-12-10")
    await I.seeInputValue("12/10/2026")
    await I.dontSeeInputIsInvalid()
  })

  test("a field shows the message on Enter", async ({ page }) => {
    const dinner = getPicker(page, "Dinner")
    await dinner.fillInput("12/25/2026")
    await dinner.pressKey("Enter")
    await seeDescription(page, "Dinner", "mm/dd/yyyy Enter 12/18/2026 or an earlier date")
  })

  test("a field shows the message once focus leaves it, until the date is fixed", async ({ page }) => {
    const dinner = getPicker(page, "Dinner")
    await dinner.fillInput("12/25/2026")
    await I.focusInput()
    await seeDescription(page, "Dinner", "mm/dd/yyyy Enter 12/18/2026 or an earlier date")

    await dinner.fillInput("12/17/2026")
    await I.focusInput()
    await seeDescription(page, "Dinner", "mm/dd/yyyy")
    await dinner.dontSeeInputIsInvalid()
  })
})
