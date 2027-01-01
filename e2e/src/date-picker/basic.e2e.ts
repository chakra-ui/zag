import { DatePickerModel } from "@zag-js/testing/playwright"
import { endOfMonth, getLocalTimeZone, startOfMonth, today } from "@internationalized/date"
import { expect, test, type Page } from "../../_test"

/** The `Selected:` line the example prints */
const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

const now = () => today(getLocalTimeZone())

const todayIso = () => now().toString()

const daysFromToday = (days: number) => now().add({ days }).toString()

/** A day of the current month */
const dayOfMonth = (day: number) => now().set({ day }).toString()

let I: DatePickerModel

test.describe("date-picker / basic", () => {
  const currentDate = new Date()
  const year = currentDate.getFullYear()
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0")

  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel({ locator: page.locator("main") })
    await page.goto("/date-picker/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.clickTrigger()
    await I.checkAccessibility()
  })

  test("should mark the trigger invalid", async ({ controls }) => {
    await I.dontSeeTriggerIsInvalid()

    await controls.bool("invalid")
    await I.seeTriggerIsInvalid()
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

  test("names the grid with the visible month", async () => {
    const format = (date: Date) => date.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    await I.clickTrigger()
    await I.seeTableName(format(currentDate))

    await I.clickNextTrigger()
    const next = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    await I.seeTableName(format(next))
  })

  test("localizes the grid name", async ({ controls, ui }) => {
    await ui.clickControls()
    await controls.select("locale", "de-DE")
    await I.clickTrigger()
    const name = currentDate.toLocaleDateString("de-DE", { month: "long", year: "numeric" })
    await I.seeTableName(name)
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
    await I.seeInputValue("93495849")
    await I.seeInputIsInvalid()
  })
})
