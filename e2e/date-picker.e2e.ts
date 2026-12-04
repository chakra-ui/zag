import { expect, test } from "./_test"
import { DatePickerModel } from "./models/datepicker.model"

let I: DatePickerModel

test.describe("datepicker [single]", () => {
  const currentDate = new Date()
  const year = currentDate.getFullYear()
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0")
  // const day = currentDate.getDate().toString().padStart(2, "0")

  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto()
  })

  test("should have no accessibility violation", async () => {
    await I.clickTrigger()
    await I.checkAccessibility()
  })

  test("opens the calendar on click trigger and focus on current date", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeTodayCellIsFocused()
  })

  test("closes the calendar on esc", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeTodayCellIsFocused()
    await I.pressKey("Escape")
    await I.dontSeeContent()
  })

  test("selecting a date with pointer", async () => {
    await I.clickTrigger()
    await I.clickTodayCell()
    await I.dontSeeContent()
    await I.seeInputIsFocused()
  })

  test("selecting a date with Space key", async () => {
    const day = currentDate.getDate().toString().padStart(2, "0")
    await I.clickTrigger()
    await I.seeTodayCellIsFocused()
    await I.pressKey("Space")
    await I.dontSeeContent()
    await I.seeInputHasValue(`${month}/${day}/${year}`)
  })

  test("navigates to next day on ArrowRight key press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeTodayCellIsFocused()
    await I.pressKey("ArrowRight")
    await I.seeNextDayCellIsFocused()
  })

  test("navigates to previous day on ArrowLeft key press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeTodayCellIsFocused()
    await I.pressKey("ArrowLeft")
    await I.seePrevDayCellIsFocused()
  })

  test("navigates to previous week on ArrowUp key press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeTodayCellIsFocused()
    await I.pressKey("ArrowUp")
    await I.seePrevDayCellIsFocused({ step: 7 })
  })

  test("navigates to next week on ArrowDown key press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeTodayCellIsFocused()
    await I.pressKey("ArrowDown")
    await I.seeNextDayCellIsFocused({ step: 7 })
  })

  test("navigates to first day of the month on Home key press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeTodayCellIsFocused()
    await I.pressKey("Home")
    await I.seeFirstDayCellIsFocused()
  })

  test("navigates to last day of the month on End key press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeTodayCellIsFocused()
    await I.pressKey("End")
    await I.seeLastDayCellIsFocused()
  })

  test("should close datepicker popup upon click on a date", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickDayCell(5)
    await I.dontSeeContent()
  })

  test("keyboard selection", async () => {
    await I.type(`02/28/${year}`)
    await I.pressKey("Enter")
    await I.seeInputHasValue(`02/28/${year}`)
  })

  test("cs-CZ locale: typing date with dot separators commits correctly", async () => {
    await I.clickControls()
    await I.controls.select("locale", "cs-CZ")

    await I.focusInput()
    await I.type("28.02.2024")

    await I.pressKey("Enter")
    await I.seeInputHasValue("28. 02. 2024")
    await I.seeSelectedValue("28. 02. 2024")
  })

  test("names the grid with the visible month", async ({ page }) => {
    const format = (date: Date) => date.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    await I.clickTrigger()
    await expect(page.getByRole("grid", { name: format(currentDate) })).toBeVisible()

    await page.getByRole("button", { name: "Switch to next month" }).click()
    const next = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    await expect(page.getByRole("grid", { name: format(next) })).toBeVisible()
  })

  test("localizes the grid name", async ({ page }) => {
    await I.clickControls()
    await I.controls.select("locale", "de-DE")
    await I.clickTrigger()
    const name = currentDate.toLocaleDateString("de-DE", { month: "long", year: "numeric" })
    await expect(page.getByRole("grid", { name })).toBeVisible()
  })

  test("keyboard selection + re-selection", async () => {
    await I.type(`02/28/${year}`)
    await I.pressKey("Enter")
    await I.seeInputHasValue(`02/28/${year}`)

    await I.pressKey("Backspace", 5) // becomes 02/28
    await I.pressKey("Enter")
    await I.seeInputHasValue(`02/28/${year}`)
  })

  test("clearing input field should clear the date picker value", async () => {
    await I.type(`${month}/05/${year}`)
    await I.pressKey("Enter")
    await I.seeInputHasValue(`${month}/05/${year}`)

    await I.clearInput()
    await I.seeInputHasValue("")
    await I.seeSelectedValue("")

    await I.clickTrigger()
    await I.clickDayCell("5")
    await I.seeInputHasValue(`${month}/05/${year}`)
  })

  test("entering invalid date should not crash the datepicker", async () => {
    await I.type("93495849")
    await I.pressKey("Enter")
    await I.seeInputHasValue("01/01/9999")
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

test.describe("datepicker [min-max]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto("/date-picker/min-max")
  })

  test("constrains date to max value on blur when out-of-range date entered", async () => {
    // Min: 2025-07-01, Max: 2025-09-30
    // Enter a date after max (2025-10-15)
    await I.type("10/15/2025")
    await I.seeInputHasValue("10/15/2025") // Verify typed value is there
    await I.clickOutsideToBlur() // Use more reliable blur method
    await I.seeInputIsNotFocused() // Verify blur completed
    await I.seeInputHasValue("09/30/2025") // Should be constrained to max
    await I.seeSelectedValue("09/30/2025")
  })

  test("constrains date to min value on blur when out-of-range date entered", async () => {
    // Min: 2025-07-01, Max: 2025-09-30
    // Enter a date before min (2025-05-15)
    await I.type("05/15/2025")
    await I.seeInputHasValue("05/15/2025") // Verify typed value is there
    await I.clickOutsideToBlur() // Use more reliable blur method
    await I.seeInputIsNotFocused() // Verify blur completed
    await I.seeInputHasValue("07/01/2025") // Should be constrained to min
    await I.seeSelectedValue("07/01/2025")
  })

  test("constrains date to max value on Enter when out-of-range date entered", async () => {
    // Min: 2025-07-01, Max: 2025-09-30
    // Enter a date after max (2025-11-20)
    await I.type("11/20/2025")
    await I.seeInputHasValue("11/20/2025") // Verify typed value is there
    await I.pressKey("Enter")
    await I.seeInputHasValue("09/30/2025") // Should be constrained to max
    await I.seeSelectedValue("09/30/2025")
  })

  test("constrains date to min value on Enter when out-of-range date entered", async () => {
    // Min: 2025-07-01, Max: 2025-09-30
    // Enter a date before min (2025-04-10)
    await I.type("04/10/2025")
    await I.seeInputHasValue("04/10/2025") // Verify typed value is there
    await I.pressKey("Enter")
    await I.seeInputHasValue("07/01/2025") // Should be constrained to min
    await I.seeSelectedValue("07/01/2025")
  })

  test("allows valid dates within range", async () => {
    // Min: 2025-07-01, Max: 2025-09-30
    // Enter a valid date within range (2025-08-15)
    await I.type("08/15/2025")
    await I.pressKey("Enter")
    await I.seeInputHasValue("08/15/2025") // Should remain unchanged
    await I.seeSelectedValue("08/15/2025")
  })
})

test.describe("datepicker / unavailable", () => {
  // Unavailable: Jun 1-4, 6-9 and 21-30, 2025
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto("/date-picker/unavailable")
  })

  test("marks unavailable days apart from disabled ones", async () => {
    await I.selectDate("06/10/2025")
    await I.clickTrigger()
    await I.seeDayCellIsUnavailable("2025-06-07")
  })

  test("clicking an unavailable day keeps the value", async () => {
    await I.selectDate("06/10/2025")
    await I.clickTrigger()
    await I.clickDay("2025-06-07")
    await I.seeSelectedValue("06/10/2025")
  })

  test("unavailable days can be focused with the keyboard", async () => {
    await I.selectDate("06/10/2025")
    await I.clickTrigger()
    await I.focusDay("2025-06-10")
    await I.pressKey("ArrowLeft")
    await I.seeDayIsFocused("2025-06-09")
  })

  test("Enter on an unavailable day keeps the value", async () => {
    await I.selectDate("06/10/2025")
    await I.clickTrigger()
    await I.focusDay("2025-06-10")
    await I.pressKey("ArrowLeft")
    await I.pressKey("Enter")
    await I.seeSelectedValue("06/10/2025")
  })

  test("typing an unavailable date and pressing Enter restores the last value", async () => {
    await I.selectDate("06/10/2025")
    await I.selectInput()
    await I.selectDate("06/07/2025")
    await I.seeInputHasValue("06/10/2025")
    await I.seeSelectedValue("06/10/2025")
  })

  test("typing an unavailable date and blurring restores the last value", async () => {
    await I.selectDate("06/10/2025")
    await I.selectInput()
    await I.type("06/22/2025")
    await I.clickOutsideToBlur()
    await I.seeInputHasValue("06/10/2025")
    await I.seeSelectedValue("06/10/2025")
  })

  test("typing an unavailable date with no value clears the input on blur", async () => {
    await I.type("06/07/2025")
    await I.clickOutsideToBlur()
    await I.seeInputHasValue("")
  })
})

test.describe("datepicker / range with unavailable dates", () => {
  // Unavailable: weekends and Jun 18, 2025. Opens on June 2025.
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto("/date-picker/range-unavailable")
  })

  test("days past an unavailable day can't end the range", async () => {
    await I.clickTrigger()
    await I.clickDay("2025-06-11")
    await I.seeDayCanEndRange("2025-06-09")
    await I.seeDayCanEndRange("2025-06-13")
    await I.seeDayCannotEndRange("2025-06-06")
    await I.seeDayCannotEndRange("2025-06-19")
  })

  test("clicking past an unavailable day keeps the start", async () => {
    await I.clickTrigger()
    await I.clickDay("2025-06-02")
    await I.clickDay("2025-06-10")
    await I.seeSelectedValue("06/02/2025")
    await I.clickDay("2025-06-06")
    await I.seeSelectedValue("06/02/2025, 06/06/2025")
  })

  test("the keyboard preview stops at days that can't end the range", async () => {
    await I.clickTrigger()
    await I.clickDay("2025-06-02")
    await I.pressKey("ArrowRight")
    await I.seeDayInHoverRange("2025-06-03")
    await I.pressKey("ArrowDown")
    await I.seeNoHoverRange()
  })

  test("Enter on a day that can't end the range keeps the start", async () => {
    await I.clickTrigger()
    await I.clickDay("2025-06-02")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeSelectedValue("06/02/2025")
    await I.seeContent()
  })

  test("allowUnavailableInRange lets a range span unavailable days", async () => {
    await I.controls.bool("allowUnavailableInRange")
    await I.clickTrigger()
    await I.clickDay("2025-06-02")
    await I.seeDayCanEndRange("2025-06-10")
    await I.clickDay("2025-06-10")
    await I.seeSelectedValue("06/02/2025, 06/10/2025")
  })

  test("an unavailable end is refused even with allowUnavailableInRange", async () => {
    await I.controls.bool("allowUnavailableInRange")
    await I.clickTrigger()
    await I.clickDay("2025-06-02")
    await I.clickDay("2025-06-07")
    await I.seeSelectedValue("06/02/2025")
  })

  test("a preset that spans an unavailable day is disabled", async () => {
    await I.seePresetIsEnabled("Work week")
    await I.seePresetIsDisabled("Two weeks")
    await I.clickPreset("Two weeks")
    await I.seeInputHasValue("", 0)
    await I.controls.bool("allowUnavailableInRange")
    await I.seePresetIsEnabled("Two weeks")
  })

  test("typing an end that spans an unavailable day keeps the start", async () => {
    await I.selectDate("06/02/2025", 0)
    await I.focusInput(1)
    await I.type("06/10/2025", 1)
    await I.clickOutsideToBlur()
    await I.seeSelectedValue("06/02/2025")
    await I.seeInputHasValue("", 1)
  })

  test("emptying the end input keeps the start", async () => {
    await I.clickPreset("Work week")
    await I.seeSelectedValue("06/02/2025, 06/06/2025")
    await I.clearInput(1)
    await I.seeInputHasValue("06/02/2025", 0)
    await I.clickOutsideToBlur()
    await I.seeInputHasValue("06/02/2025", 0)
  })
})

test.describe("datepicker [range]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto("/date-picker/range")
  })

  test("should not crash when typing end date first", async () => {
    // Regression test for issue #2809
    // Focus the end date input (index 1) first and type a valid date
    await I.focusInput(1)
    await I.type("06/15/2024", 1)
    await I.clickOutsideToBlur()

    // Should not crash and the value should be set
    await I.seeInputHasValue("06/15/2024", 1)
  })

  test("should allow selecting dates after typing end date first", async () => {
    // Type end date first
    await I.focusInput(1)
    await I.type("06/20/2024", 1)
    await I.clickOutsideToBlur()
    await I.seeInputHasValue("06/20/2024", 1)

    // Open calendar and select a start date - should not crash
    await I.clickTrigger()
    await I.seeContent()
    await I.clickDayCell(10)
    await I.seeInputHasValue("06/10/2024", 0)
  })

  test("should not crash when blurring end date input twice after typing end date first", async () => {
    // Regression test for issue #2840
    // 1. Type a valid end date first (e.g. 06/15/2024)
    await I.focusInput(1)
    await I.type("06/15/2024", 1)
    await I.clickOutsideToBlur()

    // 2. Focus again on the period end date input
    await I.focusInput(1)

    // 3. Blur the field again - should not crash
    await I.clickOutsideToBlur()

    // Should not crash and the value should still be set
    await I.seeInputHasValue("06/15/2024", 1)
  })

  test("should not crash when changing end date after typing end date first", async () => {
    // Regression test for issue #2864
    // 1. Type a valid end date first (e.g. 06/15/2024)
    await I.type("06/15/2024", 1)
    await I.clickOutsideToBlur()

    // 2. Change the end date by typing a new value (e.g., 06/15/2025)
    await I.selectInput(1)
    await I.type("06/15/2025", 1)
    await I.clickOutsideToBlur()

    // Should not crash and the new value should be set
    await I.seeInputHasValue("06/15/2025", 1)
  })

  test("normalizes reversed range dates entered via input on blur", async () => {
    // Regression test for issue #3186
    await I.focusInput(0)
    await I.type("06/20/2024", 0)
    await I.clickOutsideToBlur()

    await I.focusInput(1)
    await I.type("06/10/2024", 1)
    await I.clickOutsideToBlur()

    // dates entered in reverse order should be swapped, matching the Enter/click path
    await I.seeInputHasValue("06/10/2024", 0)
    await I.seeInputHasValue("06/20/2024", 1)
  })

  test("re-committing the start date formats it in place when focus moves to the end input right away", async () => {
    await I.focusInput(0)
    await I.type("1/15/2024", 0)
    await I.pressKey("Enter")
    await I.seeInputHasValue("01/15/2024", 0)

    // same date: only the input text sync runs
    await I.selectInput(0)
    await I.type("1/15/2024", 0)
    await I.commitInputAndFocus(0, 1)

    await I.seeInputHasValue("01/15/2024", 0)
    await I.seeInputHasValue("", 1)
  })

  test("Enter on a completed range starts a new range instead of keeping the old end", async () => {
    // create initial range
    await I.focusInput(0)
    await I.type("06/10/2024", 0)
    await I.clickOutsideToBlur()
    await I.focusInput(1)
    await I.type("06/20/2024", 1)
    await I.clickOutsideToBlur()
    await I.seeInputHasValue("06/10/2024", 0)
    await I.seeInputHasValue("06/20/2024", 1)

    // reopen and pick a new date with the keyboard
    await I.clickTrigger()
    await I.seeContent()
    await I.seeDayCellIsFocused("2024-06-10")
    await I.pressKey("ArrowRight")
    await I.seeDayCellIsFocused("2024-06-11")
    await I.pressKey("Enter")

    // should reset to a single new start, stay open and move to the next day
    await I.seeInputHasValue("06/11/2024", 0)
    await I.seeInputHasValue("", 1)
    await I.seeContent()
    await I.seeDayCellIsFocused("2024-06-12")
  })

  test("selecting a range start with Enter previews the range band", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeTodayCellIsFocused()
    await I.pressKey("Enter")
    // the start is selected and the band previews to the next focused day, without moving first
    await expect(I.todayCell).toHaveAttribute("data-range-start", "")
    await expect(I.getNextDayCell()).toHaveAttribute("data-in-hover-range", "")
  })

  test("reopening with only a start date resumes range selection", async () => {
    const start = I.getDate({ day: 10 })
    const end = I.getDate({ day: 20 })

    // commit only a start date, then click outside
    await I.clickTrigger()
    await I.seeContent()
    await I.clickDayCell(10)
    await I.clickOutsideToBlur()
    await I.seeInputHasValue(start.formatted, 0)
    await I.seeInputHasValue("", 1)

    // reopening and picking another date should complete the range
    await I.clickTrigger()
    await I.seeContent()
    await I.clickDayCell(20)
    await I.seeInputHasValue(start.formatted, 0)
    await I.seeInputHasValue(end.formatted, 1)
  })
})

test.describe("datepicker [locale numerals]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    // custom-calendar example uses locale "fa-IR" (Persian numerals)
    await I.goto("/date-picker/custom-calendar")
  })

  test("accepts the locale's native numerals typed into the input", async () => {
    // Regression test for issue #3165 (non-ASCII numbering systems were rejected)
    await I.focusInput()
    await I.type("۱۴۰۳") // Persian digits
    await expect(I.getInput()).toHaveValue(/[۰-۹]/)
  })
})

test.describe("datepicker [disabled]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto("/date-picker/inline")
    await I.clickControls()
    await I.controls.bool("disabled", true)
  })

  test("calendar cells are removed from the tab order", async () => {
    await expect(I.todayCell).toHaveAttribute("tabindex", "-1")
  })

  test("clicking a day does not change the value", async () => {
    // force past the aria-disabled grid (Playwright blocks clicks otherwise)
    await I.notTodayCell.click({ force: true })
    await I.seeSelectedValue(I.getDate({}).formatted)
  })
})

test.describe("datepicker [readonly]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto("/date-picker/inline")
    await I.clickControls()
    await I.controls.bool("readOnly", true)
  })

  test("arrow keys still move focus (calendar stays navigable)", async () => {
    await I.todayCell.focus()
    await I.pressKey("ArrowRight")
    await I.seeNextDayCellIsFocused()
  })

  test("Enter does not select the focused date", async () => {
    await I.todayCell.focus()
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")
    // value stays on today (the default), not the navigated-to next day
    await I.seeSelectedValue(I.getDate({}).formatted)
  })

  test("clicking a day does not change the value", async () => {
    await I.notTodayCell.click()
    await I.seeSelectedValue(I.getDate({}).formatted)
  })
})

test.describe("datepicker [readonly clear]", () => {
  const year = new Date().getFullYear()

  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto("/date-picker/basic")
  })

  test("clear trigger does not clear the value when readOnly", async () => {
    await I.type(`02/15/${year}`)
    await I.pressKey("Enter")
    await I.seeInputHasValue(`02/15/${year}`)

    await I.clickControls()
    await I.controls.bool("readOnly", true)
    await I.clickClearTrigger()

    await I.seeInputHasValue(`02/15/${year}`)
  })
})

test.describe("datepicker [controlled open]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto("/date-picker/open-control")
  })

  test("controlled open={false} wins over defaultOpen", async () => {
    await I.dontSeeContent()
  })
})

test.describe("datepicker [min-view]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto("/date-picker/month")
  })

  test("defaults to the month view when minView is month", async () => {
    await I.clickTrigger()
    await expect(I.tableForView("month")).toBeVisible()
  })
})

test.describe("datepicker [multiple month + maxSelectedDates]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto("/date-picker/multi-month")
  })

  test("selecting beyond the max does not crash", async () => {
    await I.clickTrigger()

    await I.getMonthCell("Jan").click()
    await I.getMonthCell("Feb").click()
    await expect(I.getMonthCell("Jan")).toHaveAttribute("data-selected", "")
    await expect(I.getMonthCell("Feb")).toHaveAttribute("data-selected", "")

    // third selection must be rejected without throwing
    await I.getMonthCell("Mar").click()
    await expect(I.getMonthCell("Mar")).not.toHaveAttribute("data-selected", "")
    await expect(I.getMonthCell("Jan")).toHaveAttribute("data-selected", "")
  })
})

test.describe("date-picker / focus moved on value change", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto("/date-picker/focus-next-field")
  })

  test("should keep focus where onValueChange moved it", async () => {
    await I.clickTrigger()
    await I.clickDayCell(11)
    await I.seeElementStaysFocused("next-field")
  })
})
