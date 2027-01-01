import { DatePickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

/** The `Selected:` line the example prints */
const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

/** Clicks a blank spot of the page, blurring the inputs */
const blurInputs = (page: Page) => page.locator("main").click({ position: { x: 10, y: 10 } })

let I: DatePickerModel

test.describe("date-picker / unavailable", () => {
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

  test("typing an unavailable date and pressing Enter keeps the last value", async ({ page }) => {
    await I.enterDate("06/10/2025")
    await I.fillInput("06/07/2025")
    await I.pressKey("Enter")
    await I.seeInputValue("06/07/2025")
    await seeSelectedValue(page, "06/10/2025")
  })

  test("typing an unavailable date and blurring keeps the last value", async ({ page }) => {
    await I.enterDate("06/10/2025")
    await I.fillInput("06/22/2025")
    await blurInputs(page)
    await I.seeInputValue("06/22/2025")
    await seeSelectedValue(page, "06/10/2025")
  })

  test("typing an unavailable date with no value selects nothing on blur", async ({ page }) => {
    await I.focusInput()
    await I.type("06/07/2025")
    await blurInputs(page)
    await I.seeInputValue("06/07/2025")
    await seeSelectedValue(page, "")
  })
})
