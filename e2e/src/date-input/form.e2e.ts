import { DateInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSubmitted = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toHaveText(`Submitted: ${value}`)

let I: DateInputModel

test.describe("date-input / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/form")
  })

  test("Enter submits the typed date", async ({ page }) => {
    await I.focusSegment("month")
    await I.type("03152024")
    await I.pressKey("Enter")
    await seeSubmitted(page, `{"arrival":"3/15/2024"}`)
  })

  test("Enter submits from a read-only field", async ({ page, controls }) => {
    await controls.bool("readOnly")
    await I.focusSegment("month")
    await I.pressKey("Enter")
    await seeSubmitted(page, "{}")
  })
})
