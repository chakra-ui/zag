import { DateInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSubmitted = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toHaveText(`Submitted: ${value}`)

const submit = (page: Page) => page.getByRole("button", { name: "Book" }).click()

const reset = (page: Page) => page.getByRole("button", { name: "Reset" }).click()

let I: DateInputModel

test.describe("date-input / default value", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/default-value")
  })

  test("submits the default date", async ({ page }) => {
    await submit(page)
    await seeSubmitted(page, `{"arrival":"11/2/2026"}`)
  })

  test("reset brings back the default date", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("12252027")
    await reset(page)
    await I.seeSegmentText("month", "11")
    await I.seeSegmentText("day", "2")
    await I.seeSegmentText("year", "2026")

    await submit(page)
    await seeSubmitted(page, `{"arrival":"11/2/2026"}`)
  })

  test("reset fills a cleared segment again", async ({ page }) => {
    await I.clickSegment("day")
    await I.pressKey("Backspace")
    await I.seeSegmentIsPlaceholder("day")

    await reset(page)
    await I.seeSegmentText("day", "2")
  })

  test("a date with a cleared segment can't be submitted", async ({ page }) => {
    await I.clickSegment("day")
    await I.pressKey("Backspace")
    await submit(page)
    await I.seeSegmentIsFocused("day")
    await seeSubmitted(page, "-")

    await I.type("15")
    await submit(page)
    await seeSubmitted(page, `{"arrival":"11/15/2026"}`)
  })
})
