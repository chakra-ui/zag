import { DatePickerModel } from "@zag-js/testing/playwright"
import { DateFormatter, getLocalTimeZone, parseDate, today } from "@internationalized/date"
import { test } from "../../_test"
import { addOutsideButton, pressOutsideButton, seeOutsideClicks } from "../../_utils"
import { ScrollLockModel } from "../../models/scroll-lock.model"

const now = () => today(getLocalTimeZone())

const daysFromToday = (days: number) => now().add({ days }).toString()

const notTodayIso = () => (now().day === 1 ? daysFromToday(1) : daysFromToday(-1))

/** How the example's input shows a date: `MM/DD/YYYY` */
function formatDate(iso: string) {
  const timeZone = getLocalTimeZone()
  const formatter = new DateFormatter("en", { timeZone, day: "2-digit", month: "2-digit", year: "numeric" })
  return formatter.format(parseDate(iso).toDate(timeZone))
}

let I: DatePickerModel

test.describe("date-picker / modal", () => {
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

  test("modal: the input stays usable", async ({ controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()

    await I.clickInput()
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
