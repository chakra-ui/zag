import { DatePickerModel } from "@zag-js/testing/playwright"
import { DateFormatter, getLocalTimeZone, parseDate, today } from "@internationalized/date"
import { expect, test, type Page } from "../../_test"

/** The `Selected:` line the example prints */
const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

const now = () => today(getLocalTimeZone())

const todayIso = () => now().toString()

const daysFromToday = (days: number) => now().add({ days }).toString()

const notTodayIso = () => (now().day === 1 ? daysFromToday(1) : daysFromToday(-1))

/** How the example's input shows a date: `MM/DD/YYYY` */
function formatDate(iso: string) {
  const timeZone = getLocalTimeZone()
  const formatter = new DateFormatter("en", { timeZone, day: "2-digit", month: "2-digit", year: "numeric" })
  return formatter.format(parseDate(iso).toDate(timeZone))
}

let I: DatePickerModel

test.describe("date-picker / read-only", () => {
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
