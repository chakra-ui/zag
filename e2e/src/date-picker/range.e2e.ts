import { DatePickerModel } from "@zag-js/testing/playwright"
import { DateFormatter, getLocalTimeZone, parseDate, today } from "@internationalized/date"
import { test, type Page } from "../../_test"

const now = () => today(getLocalTimeZone())

const todayIso = () => now().toString()

const daysFromToday = (days: number) => now().add({ days }).toString()

/** A day of the current month */
const dayOfMonth = (day: number) => now().set({ day }).toString()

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

test.describe("date-picker / range", () => {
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
