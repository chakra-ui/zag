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

test.describe("date-picker / disabled", () => {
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
