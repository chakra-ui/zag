import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

/** The `Selected:` line the example prints */
const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

/** Clicks a blank spot of the page, blurring the inputs */
const blurInputs = (page: Page) => page.locator("main").click({ position: { x: 10, y: 10 } })

let I: DatePickerModel

test.describe("date-picker / range with unavailable dates", () => {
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
    await I.seeInputValue("06/10/2025", { index: 1 })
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
