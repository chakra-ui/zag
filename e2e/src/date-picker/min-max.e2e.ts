import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

/** The `Selected:` line the example prints */
const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

/** Clicks a blank spot of the page, blurring the inputs */
const blurInputs = (page: Page) => page.locator("main").click({ position: { x: 10, y: 10 } })

let I: DatePickerModel

test.describe("date-picker / min-max", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/min-max")
  })

  test("constrains date to max value on blur when out-of-range date entered", async ({ page }) => {
    // Min: 2025-07-01, Max: 2025-09-30
    // Enter a date after max (2025-10-15)
    await I.focusInput()
    await I.type("10/15/2025")
    await I.seeInputValue("10/15/2025") // Verify typed value is there
    await blurInputs(page) // Use more reliable blur method
    await I.dontSeeInputIsFocused() // Verify blur completed
    await I.seeInputValue("09/30/2025") // Should be constrained to max
    await seeSelectedValue(page, "09/30/2025")
  })

  test("constrains date to min value on blur when out-of-range date entered", async ({ page }) => {
    // Min: 2025-07-01, Max: 2025-09-30
    // Enter a date before min (2025-05-15)
    await I.focusInput()
    await I.type("05/15/2025")
    await I.seeInputValue("05/15/2025") // Verify typed value is there
    await blurInputs(page) // Use more reliable blur method
    await I.dontSeeInputIsFocused() // Verify blur completed
    await I.seeInputValue("07/01/2025") // Should be constrained to min
    await seeSelectedValue(page, "07/01/2025")
  })

  test("constrains date to max value on Enter when out-of-range date entered", async ({ page }) => {
    // Min: 2025-07-01, Max: 2025-09-30
    // Enter a date after max (2025-11-20)
    await I.focusInput()
    await I.type("11/20/2025")
    await I.seeInputValue("11/20/2025") // Verify typed value is there
    await I.pressKey("Enter")
    await I.seeInputValue("09/30/2025") // Should be constrained to max
    await seeSelectedValue(page, "09/30/2025")
  })

  test("constrains date to min value on Enter when out-of-range date entered", async ({ page }) => {
    // Min: 2025-07-01, Max: 2025-09-30
    // Enter a date before min (2025-04-10)
    await I.focusInput()
    await I.type("04/10/2025")
    await I.seeInputValue("04/10/2025") // Verify typed value is there
    await I.pressKey("Enter")
    await I.seeInputValue("07/01/2025") // Should be constrained to min
    await seeSelectedValue(page, "07/01/2025")
  })

  test("allows valid dates within range", async ({ page }) => {
    // Min: 2025-07-01, Max: 2025-09-30
    // Enter a valid date within range (2025-08-15)
    await I.focusInput()
    await I.type("08/15/2025")
    await I.pressKey("Enter")
    await I.seeInputValue("08/15/2025") // Should remain unchanged
    await seeSelectedValue(page, "08/15/2025")
  })
})
