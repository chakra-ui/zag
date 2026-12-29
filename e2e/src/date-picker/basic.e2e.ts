import { DatePickerModel } from "@zag-js/testing/playwright"
import { DateFormatter, endOfMonth, getLocalTimeZone, parseDate, startOfMonth, today } from "@internationalized/date"
import { expect, test, type Page } from "../../_test"
import { addOutsideButton, pressOutsideButton, seeOutsideClicks } from "../../_utils"
import { ScrollLockModel } from "../../models/scroll-lock.model"

/** The `Selected:` line the example prints */
const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

const now = () => today(getLocalTimeZone())
const todayIso = () => now().toString()
const daysFromToday = (days: number) => now().add({ days }).toString()
/** A day of the current month */
const dayOfMonth = (day: number) => now().set({ day }).toString()
const notTodayIso = () => (now().day === 1 ? daysFromToday(1) : daysFromToday(-1))

/** How the example's input shows a date: `MM/DD/YYYY` */
function formatDate(iso: string) {
  const timeZone = getLocalTimeZone()
  const formatter = new DateFormatter("en", { timeZone, day: "2-digit", month: "2-digit", year: "numeric" })
  return formatter.format(parseDate(iso).toDate(timeZone))
}

/** Clicks a blank spot of the page, blurring the inputs */
const blurInputs = (page: Page) => page.locator("main").click({ position: { x: 10, y: 10 } })

/** Enter in one input, then focus another in the same task */
function commitInputAndFocus(page: Page, from: number, to: number) {
  return page.evaluate(
    ([from, to]) => {
      const input = (index: number) =>
        document.querySelector<HTMLInputElement>(`[data-date-picker-input][data-index="${index}"]`)!
      input(from).dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }))
      input(to).focus()
    },
    [from, to],
  )
}

let I: DatePickerModel

test.describe("datepicker [single]", () => {
  const currentDate = new Date()
  const year = currentDate.getFullYear()
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0")
  // const day = currentDate.getDate().toString().padStart(2, "0")

  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.clickTrigger()
    await I.checkAccessibility()
  })

  test("should mark the trigger invalid", async ({ page, controls }) => {
    const trigger = page.locator("[data-date-picker-trigger]")
    await expect(trigger).not.toHaveAttribute("data-invalid")
    await controls.bool("invalid")
    await expect(trigger).toHaveAttribute("data-invalid", "")
  })

  test("opens the calendar on click trigger and focus on current date", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeDayCellIsFocused(todayIso())
  })

  test("closes the calendar on esc", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeDayCellIsFocused(todayIso())
    await I.pressKey("Escape")
    await I.dontSeeContent()
  })

  test("selecting a date with pointer", async () => {
    await I.clickTrigger()
    await I.clickDayCell(todayIso())
    await I.dontSeeContent()
    await I.seeInputIsFocused()
  })

  test("selecting a date with Space key", async () => {
    const day = currentDate.getDate().toString().padStart(2, "0")
    await I.clickTrigger()
    await I.seeDayCellIsFocused(todayIso())
    await I.pressKey("Space")
    await I.dontSeeContent()
    await I.seeInputValue(`${month}/${day}/${year}`)
  })

  test("navigates to next day on ArrowRight key press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeDayCellIsFocused(todayIso())
    await I.pressKey("ArrowRight")
    await I.seeDayCellIsFocused(daysFromToday(1))
  })

  test("navigates to previous day on ArrowLeft key press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeDayCellIsFocused(todayIso())
    await I.pressKey("ArrowLeft")
    await I.seeDayCellIsFocused(daysFromToday(-1))
  })

  test("navigates to previous week on ArrowUp key press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeDayCellIsFocused(todayIso())
    await I.pressKey("ArrowUp")
    await I.seeDayCellIsFocused(daysFromToday(-7))
  })

  test("navigates to next week on ArrowDown key press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeDayCellIsFocused(todayIso())
    await I.pressKey("ArrowDown")
    await I.seeDayCellIsFocused(daysFromToday(7))
  })

  test("navigates to first day of the month on Home key press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeDayCellIsFocused(todayIso())
    await I.pressKey("Home")
    await I.seeDayCellIsFocused(startOfMonth(now()).toString())
  })

  test("navigates to last day of the month on End key press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeDayCellIsFocused(todayIso())
    await I.pressKey("End")
    await I.seeDayCellIsFocused(endOfMonth(now()).toString())
  })

  test("should close datepicker popup upon click on a date", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickDayCell(dayOfMonth(5))
    await I.dontSeeContent()
  })

  test("keyboard selection", async () => {
    await I.focusInput()
    await I.type(`02/28/${year}`)
    await I.pressKey("Enter")
    await I.seeInputValue(`02/28/${year}`)
  })

  test("cs-CZ locale: typing date with dot separators commits correctly", async ({ page, controls, ui }) => {
    await ui.clickControls()
    await controls.select("locale", "cs-CZ")

    await I.focusInput()
    await I.type("28.02.2024")

    await I.pressKey("Enter")
    await I.seeInputValue("28. 02. 2024")
    await seeSelectedValue(page, "28. 02. 2024")
  })

  test("names the grid with the visible month", async ({ page }) => {
    const format = (date: Date) => date.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    await I.clickTrigger()
    await expect(page.getByRole("grid", { name: format(currentDate) })).toBeVisible()

    await page.getByRole("button", { name: "Switch to next month" }).click()
    const next = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    await expect(page.getByRole("grid", { name: format(next) })).toBeVisible()
  })

  test("localizes the grid name", async ({ page, controls, ui }) => {
    await ui.clickControls()
    await controls.select("locale", "de-DE")
    await I.clickTrigger()
    const name = currentDate.toLocaleDateString("de-DE", { month: "long", year: "numeric" })
    await expect(page.getByRole("grid", { name })).toBeVisible()
  })

  test("keyboard selection + re-selection", async () => {
    await I.focusInput()
    await I.type(`02/28/${year}`)
    await I.pressKey("Enter")
    await I.seeInputValue(`02/28/${year}`)

    await I.pressKey("Backspace", 5) // becomes 02/28
    await I.pressKey("Enter")
    await I.seeInputValue(`02/28/${year}`)
  })

  test("clearing input field should clear the date picker value", async ({ page }) => {
    await I.focusInput()
    await I.type(`${month}/05/${year}`)
    await I.pressKey("Enter")
    await I.seeInputValue(`${month}/05/${year}`)

    await I.fillInput("")
    await I.seeInputValue("")
    await seeSelectedValue(page, "")

    await I.clickTrigger()
    await I.clickDayCell(dayOfMonth(5))
    await I.seeInputValue(`${month}/05/${year}`)
  })

  test("entering invalid date should not crash the datepicker", async () => {
    await I.focusInput()
    await I.type("93495849")
    await I.pressKey("Enter")
    await I.seeInputValue("01/01/9349")
  })

  // test("click trigger + focus input + selection, set value in input", async () => {
  //   await I.clickTrigger()
  //   await I.seeContent()

  //   await I.focusInput()
  //   await I.seeContent()

  //   // 5th day
  //   await I.clickDayCell(5)
  //   const day = I.getDate({ day: 5 })
  //   await I.seeInputHasValue(day.formatted)
  // })

  // test("updates the calendar when a year selected from the dropdown", async ({ page }) => {})
  // test("updates the calendar when a month selected from the dropdown", async ({ page }) => {})

  // test("navigates to next week on ArrowDown key press", async ({ page }) => {})
  // test("navigates to previous week on ArrowUp key press", async ({ page }) => {})

  // test("navigates to next month on PageDown key press", async ({ page }) => {})
  // test("navigates to previous month on PageUp key press", async ({ page }) => {})

  // test("navigates to next year on Shift+PageDown key press", async ({ page }) => {})
  // test("navigates to previous year on Shift+PageUp key press", async ({ page }) => {})

  // test("renders previous month when the left arrow is clicked", async ({ page }) => {})
  // test("renders next month when the right arrow is clicked", async ({ page }) => {})
})

test.describe("datepicker / modal", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/basic")
    await addOutsideButton(page)
  })

  test("non-modal: a press outside closes the calendar and reaches the page", async ({ page }) => {
    const lock = new ScrollLockModel({ page })

    await I.clickTrigger()
    await I.seeContent()
    await lock.dontSeeIsLocked()

    await pressOutsideButton(page)
    await I.dontSeeContent()
    await seeOutsideClicks(page, 1)
  })

  test("modal: locks scroll while open", async ({ page, controls }) => {
    const lock = new ScrollLockModel({ page })
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()
    await lock.seeIsLocked()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await lock.dontSeeIsLocked()
  })

  test("modal: a press outside only closes the calendar", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()

    await pressOutsideButton(page)
    await I.dontSeeContent()
    await seeOutsideClicks(page, 0)
  })

  test("modal: the calendar stays usable", async ({ controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.clickDayCell(notTodayIso())
    await I.seeInputValue(formatDate(notTodayIso()))
  })

  test("modal: the input stays usable", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()

    await page.locator("[data-date-picker-input]").first().click()
    await I.seeInputIsFocused()
    await I.seeContent()
  })

  test("modal: the page is usable again after the calendar closes", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.pressKey("Escape")
    await I.dontSeeContent()

    await pressOutsideButton(page)
    await seeOutsideClicks(page, 1)
  })
})

test.describe("datepicker [min-max]", () => {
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

test.describe("datepicker / unavailable", () => {
  // Unavailable: Jun 1-4, 6-9 and 21-30, 2025
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/unavailable")
  })

  test("marks unavailable days apart from disabled ones", async () => {
    await I.enterDate("06/10/2025")
    await I.clickTrigger()
    await I.seeDayCellIsUnavailable("2025-06-07")
  })

  test("clicking an unavailable day keeps the value", async ({ page }) => {
    await I.enterDate("06/10/2025")
    await I.clickTrigger()
    await I.clickDayCell("2025-06-07", { force: true })
    await seeSelectedValue(page, "06/10/2025")
  })

  test("unavailable days can be focused with the keyboard", async () => {
    await I.enterDate("06/10/2025")
    await I.clickTrigger()
    await I.focusDayCell("2025-06-10")
    await I.pressKey("ArrowLeft")
    await I.seeDayCellIsFocused("2025-06-09")
  })

  test("Enter on an unavailable day keeps the value", async ({ page }) => {
    await I.enterDate("06/10/2025")
    await I.clickTrigger()
    await I.focusDayCell("2025-06-10")
    await I.pressKey("ArrowLeft")
    await I.pressKey("Enter")
    await seeSelectedValue(page, "06/10/2025")
  })

  test("typing an unavailable date and pressing Enter restores the last value", async ({ page }) => {
    await I.enterDate("06/10/2025")
    await I.fillInput("06/07/2025")
    await I.pressKey("Enter")
    await I.seeInputValue("06/10/2025")
    await seeSelectedValue(page, "06/10/2025")
  })

  test("typing an unavailable date and blurring restores the last value", async ({ page }) => {
    await I.enterDate("06/10/2025")
    await I.fillInput("06/22/2025")
    await blurInputs(page)
    await I.seeInputValue("06/10/2025")
    await seeSelectedValue(page, "06/10/2025")
  })

  test("typing an unavailable date with no value clears the input on blur", async ({ page }) => {
    await I.focusInput()
    await I.type("06/07/2025")
    await blurInputs(page)
    await I.seeInputValue("")
  })
})

test.describe("datepicker / range with unavailable dates", () => {
  // Unavailable: weekends and Jun 18, 2025. Opens on June 2025.
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/range-unavailable")
  })

  test("days past an unavailable day can't end the range", async () => {
    await I.clickTrigger()
    await I.clickDayCell("2025-06-11", { force: true })
    await I.seeDayCellCanEndRange("2025-06-09")
    await I.seeDayCellCanEndRange("2025-06-13")
    await I.dontSeeDayCellCanEndRange("2025-06-06")
    await I.dontSeeDayCellCanEndRange("2025-06-19")
  })

  test("clicking past an unavailable day keeps the start", async ({ page }) => {
    await I.clickTrigger()
    await I.clickDayCell("2025-06-02", { force: true })
    await I.clickDayCell("2025-06-10", { force: true })
    await seeSelectedValue(page, "06/02/2025")
    await I.clickDayCell("2025-06-06", { force: true })
    await seeSelectedValue(page, "06/02/2025, 06/06/2025")
  })

  test("the keyboard preview stops at days that can't end the range", async () => {
    await I.clickTrigger()
    await I.clickDayCell("2025-06-02", { force: true })
    await I.pressKey("ArrowRight")
    await I.seeDayCellIsInHoverRange("2025-06-03")
    await I.pressKey("ArrowDown")
    await I.dontSeeHoverRange()
  })

  test("Enter on a day that can't end the range keeps the start", async ({ page }) => {
    await I.clickTrigger()
    await I.clickDayCell("2025-06-02", { force: true })
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await seeSelectedValue(page, "06/02/2025")
    await I.seeContent()
  })

  test("allowUnavailableInRange lets a range span unavailable days", async ({ page, controls }) => {
    await controls.bool("allowUnavailableInRange")
    await I.clickTrigger()
    await I.clickDayCell("2025-06-02", { force: true })
    await I.seeDayCellCanEndRange("2025-06-10")
    await I.clickDayCell("2025-06-10", { force: true })
    await seeSelectedValue(page, "06/02/2025, 06/10/2025")
  })

  test("an unavailable end is refused even with allowUnavailableInRange", async ({ page, controls }) => {
    await controls.bool("allowUnavailableInRange")
    await I.clickTrigger()
    await I.clickDayCell("2025-06-02", { force: true })
    await I.clickDayCell("2025-06-07", { force: true })
    await seeSelectedValue(page, "06/02/2025")
  })

  test("a preset that spans an unavailable day is disabled", async ({ controls }) => {
    await I.dontSeePresetTriggerIsDisabled("Work week")
    await I.seePresetTriggerIsDisabled("Two weeks")
    await I.clickPresetTrigger("Two weeks", { force: true })
    await I.seeInputValue("", { index: 0 })
    await controls.bool("allowUnavailableInRange")
    await I.dontSeePresetTriggerIsDisabled("Two weeks")
  })

  test("typing an end that spans an unavailable day keeps the start", async ({ page }) => {
    await I.enterDate("06/02/2025")
    await I.focusInput({ index: 1 })
    await I.type("06/10/2025")
    await blurInputs(page)
    await seeSelectedValue(page, "06/02/2025")
    await I.seeInputValue("", { index: 1 })
  })

  test("emptying the end input keeps the start", async ({ page }) => {
    await I.clickPresetTrigger("Work week", { force: true })
    await seeSelectedValue(page, "06/02/2025, 06/06/2025")
    await I.fillInput("", { index: 1 })
    await I.seeInputValue("06/02/2025", { index: 0 })
    await blurInputs(page)
    await I.seeInputValue("06/02/2025", { index: 0 })
  })
})

test.describe("datepicker [range]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/range")
  })

  test("should not crash when typing end date first", async ({ page }) => {
    // Regression test for issue #2809
    // Focus the end date input (index 1) first and type a valid date
    await I.focusInput({ index: 1 })
    await I.type("06/15/2024")
    await blurInputs(page)

    // Should not crash and the value should be set
    await I.seeInputValue("06/15/2024", { index: 1 })
  })

  test("should allow selecting dates after typing end date first", async ({ page }) => {
    // Type end date first
    await I.focusInput({ index: 1 })
    await I.type("06/20/2024")
    await blurInputs(page)
    await I.seeInputValue("06/20/2024", { index: 1 })

    // Open calendar and select a start date - should not crash
    await I.clickTrigger()
    await I.seeContent()
    await I.clickDayCell("2024-06-10")
    await I.seeInputValue("06/10/2024", { index: 0 })
  })

  test("should not crash when blurring end date input twice after typing end date first", async ({ page }) => {
    // Regression test for issue #2840
    // 1. Type a valid end date first (e.g. 06/15/2024)
    await I.focusInput({ index: 1 })
    await I.type("06/15/2024")
    await blurInputs(page)

    // 2. Focus again on the period end date input
    await I.focusInput({ index: 1 })

    // 3. Blur the field again - should not crash
    await blurInputs(page)

    // Should not crash and the value should still be set
    await I.seeInputValue("06/15/2024", { index: 1 })
  })

  test("should not crash when changing end date after typing end date first", async ({ page }) => {
    // Regression test for issue #2864
    // 1. Type a valid end date first (e.g. 06/15/2024)
    await I.focusInput({ index: 1 })
    await I.type("06/15/2024")
    await blurInputs(page)

    // 2. Change the end date by typing a new value (e.g., 06/15/2025)
    await I.fillInput("06/15/2025", { index: 1 })
    await blurInputs(page)

    // Should not crash and the new value should be set
    await I.seeInputValue("06/15/2025", { index: 1 })
  })

  test("normalizes reversed range dates entered via input on blur", async ({ page }) => {
    // Regression test for issue #3186
    await I.focusInput({ index: 0 })
    await I.type("06/20/2024")
    await blurInputs(page)

    await I.focusInput({ index: 1 })
    await I.type("06/10/2024")
    await blurInputs(page)

    // dates entered in reverse order should be swapped, matching the Enter/click path
    await I.seeInputValue("06/10/2024", { index: 0 })
    await I.seeInputValue("06/20/2024", { index: 1 })
  })

  test("re-committing the start date formats it in place when focus moves to the end input right away", async ({
    page,
  }) => {
    await I.focusInput({ index: 0 })
    await I.type("1/15/2024")
    await I.pressKey("Enter")
    await I.seeInputValue("01/15/2024", { index: 0 })

    // same date: only the input text sync runs
    await I.fillInput("1/15/2024", { index: 0 })
    await commitInputAndFocus(page, 0, 1)

    await I.seeInputValue("01/15/2024", { index: 0 })
    await I.seeInputValue("", { index: 1 })
  })

  test("Enter on a completed range starts a new range instead of keeping the old end", async ({ page }) => {
    // create initial range
    await I.focusInput({ index: 0 })
    await I.type("06/10/2024")
    await blurInputs(page)
    await I.focusInput({ index: 1 })
    await I.type("06/20/2024")
    await blurInputs(page)
    await I.seeInputValue("06/10/2024", { index: 0 })
    await I.seeInputValue("06/20/2024", { index: 1 })

    // reopen and pick a new date with the keyboard
    await I.clickTrigger()
    await I.seeContent()
    await I.seeDayCellIsFocused("2024-06-10")
    await I.pressKey("ArrowRight")
    await I.seeDayCellIsFocused("2024-06-11")
    await I.pressKey("Enter")

    // should reset to a single new start, stay open and move to the next day
    await I.seeInputValue("06/11/2024", { index: 0 })
    await I.seeInputValue("", { index: 1 })
    await I.seeContent()
    await I.seeDayCellIsFocused("2024-06-12")
  })

  test("selecting a range start with Enter previews the range band", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeDayCellIsFocused(todayIso())
    await I.pressKey("Enter")
    // the start is selected and the band previews to the next focused day, without moving first
    await I.seeDayCellIsRangeStart(todayIso())
    await I.seeDayCellIsInHoverRange(daysFromToday(1))
  })

  test("reopening with only a start date resumes range selection", async ({ page }) => {
    const start = formatDate(dayOfMonth(10))
    const end = formatDate(dayOfMonth(20))

    // commit only a start date, then click outside
    await I.clickTrigger()
    await I.seeContent()
    await I.clickDayCell(dayOfMonth(10))
    await blurInputs(page)
    await I.seeInputValue(start, { index: 0 })
    await I.seeInputValue("", { index: 1 })

    // reopening and picking another date should complete the range
    await I.clickTrigger()
    await I.seeContent()
    await I.clickDayCell(dayOfMonth(20))
    await I.seeInputValue(start, { index: 0 })
    await I.seeInputValue(end, { index: 1 })
  })
})

test.describe("datepicker [locale numerals]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    // custom-calendar example uses locale "fa-IR" (Persian numerals)
    await page.goto("/date-picker/custom-calendar")
  })

  test("accepts the locale's native numerals typed into the input", async () => {
    // Regression test for issue #3165 (non-ASCII numbering systems were rejected)
    await I.focusInput()
    await I.type("۱۴۰۳") // Persian digits
    await expect.poll(() => I.grabInputValue()).toMatch(/[۰-۹]/)
  })
})

test.describe("datepicker [disabled]", () => {
  test.beforeEach(async ({ page, controls, ui }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/inline")
    await ui.clickControls()
    await controls.bool("disabled", true)
  })

  test("calendar cells are removed from the tab order", async () => {
    await I.dontSeeDayCellIsTabbable(todayIso())
  })

  test("clicking a day does not change the value", async ({ page }) => {
    // force past the aria-disabled grid (Playwright blocks clicks otherwise)
    await I.clickDayCell(notTodayIso(), { force: true })
    await seeSelectedValue(page, formatDate(todayIso()))
  })
})

test.describe("datepicker [readonly]", () => {
  test.beforeEach(async ({ page, controls, ui }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/inline")
    await ui.clickControls()
    await controls.bool("readOnly", true)
  })

  test("arrow keys still move focus (calendar stays navigable)", async () => {
    await I.focusDayCell(todayIso())
    await I.pressKey("ArrowRight")
    await I.seeDayCellIsFocused(daysFromToday(1))
  })

  test("Enter does not select the focused date", async ({ page }) => {
    await I.focusDayCell(todayIso())
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")
    // value stays on today (the default), not the navigated-to next day
    await seeSelectedValue(page, formatDate(todayIso()))
  })

  test("clicking a day does not change the value", async ({ page }) => {
    await I.clickDayCell(notTodayIso())
    await seeSelectedValue(page, formatDate(todayIso()))
  })
})

test.describe("datepicker [readonly clear]", () => {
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

test.describe("datepicker [controlled open]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/open-control")
  })

  test("controlled open={false} wins over defaultOpen", async () => {
    await I.dontSeeContent()
  })
})

test.describe("datepicker [view focus]", () => {
  const focusedCell = (page: Page, view: string) =>
    page.locator(`[data-date-picker-table-cell-trigger][data-view="${view}"]:focus`)

  const viewTrigger = (page: Page, view: string) => page.locator(`[data-date-picker-view-trigger][data-view="${view}"]`)

  test("[keyboard] should keep focus on a cell when the view changes", async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/basic")
    await I.clickTrigger()
    await I.seeContent()

    await viewTrigger(page, "day").press("Enter")
    await expect(focusedCell(page, "month")).toBeVisible()

    await viewTrigger(page, "month").press("Enter")
    await expect(focusedCell(page, "year")).toBeVisible()

    await I.pressKey("Enter")
    await expect(focusedCell(page, "month")).toBeVisible()

    await I.pressKey("Enter")
    await expect(focusedCell(page, "day")).toBeVisible()

    const day = await focusedCell(page, "day").textContent()
    await I.pressKey("ArrowRight")
    await expect(focusedCell(page, "day")).not.toHaveText(day!)
  })
})

test.describe("datepicker [min-view]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/month")
  })

  test("defaults to the month view when minView is month", async () => {
    await I.clickTrigger()
    await I.seeView("month")
  })
})

test.describe("datepicker [multiple month + maxSelectedDates]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/multi-month")
  })

  test("selecting beyond the max does not crash", async () => {
    await I.clickTrigger()

    await I.clickMonthCell(1)
    await I.clickMonthCell(2)
    await I.seeMonthCellIsSelected(1)
    await I.seeMonthCellIsSelected(2)

    // third selection must be rejected without throwing
    await I.clickMonthCell(3)
    await I.dontSeeMonthCellIsSelected(3)
    await I.seeMonthCellIsSelected(1)
  })
})

test.describe("date-picker / focus moved on value change", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/focus-next-field")
  })

  test("should keep focus where onValueChange moved it", async ({ ui }) => {
    await I.clickTrigger()
    await I.clickDayCell(dayOfMonth(11))
    await ui.seeElementStaysFocused("next-field")
  })
})
