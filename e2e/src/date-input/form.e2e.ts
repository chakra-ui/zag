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

  test("Enter submits a year still being typed", async ({ page }) => {
    await I.focusSegment("month")
    await I.type("031524")
    await I.pressKey("Enter")
    await seeSubmitted(page, `{"arrival":"3/15/24"}`)
  })

  test("Enter submits a changed date, not the old one", async ({ page }) => {
    await I.focusSegment("month")
    await I.type("03152024")
    await I.clickSegment("month")
    await I.type("1")
    await I.pressKey("Enter")
    await seeSubmitted(page, `{"arrival":"1/15/2024"}`)
  })

  test("resetting the form clears a typed date", async ({ page }) => {
    await I.focusSegment("month")
    await I.type("03152024")
    await I.resetForm()
    await I.seeSegmentIsPlaceholder("month")
    await I.seeSegmentIsPlaceholder("day")
    await I.seeSegmentIsPlaceholder("year")

    await page.getByRole("button", { name: "Book" }).click()
    await seeSubmitted(page, "{}")
  })

  test("resetting the form clears a partly typed date", async () => {
    await I.focusSegment("month")
    await I.type("031")
    await I.resetForm()
    await I.seeSegmentIsPlaceholder("month")
    await I.seeSegmentIsPlaceholder("day")
  })

  test("a required date can't be submitted empty", async ({ page, controls }) => {
    await controls.bool("required")
    await page.getByRole("button", { name: "Book" }).click()
    await seeSubmitted(page, "-")
    await I.seeSegmentIsFocused("month")
  })

  test("a partly filled date can't be submitted", async ({ page }) => {
    await I.focusSegment("month")
    await I.type("03")
    await page.getByRole("button", { name: "Book" }).click()
    await I.seeSegmentIsFocused("day")
    await seeSubmitted(page, "-")
  })

  test("Enter in a partly filled date moves to the empty segment", async ({ page }) => {
    await I.focusSegment("month")
    await I.type("0315")
    await I.focusSegment("month")
    await I.pressKey("Enter")
    await I.seeSegmentIsFocused("year")
    await seeSubmitted(page, "-")
  })

  test("a date emptied again can be submitted", async ({ page }) => {
    await I.focusSegment("month")
    await I.type("3")
    await I.focusSegment("month")
    await I.pressKey("Backspace")
    await page.getByRole("button", { name: "Book" }).click()
    await seeSubmitted(page, "{}")
  })

  test("a partly filled date doesn't block the form when it's read-only", async ({ page, controls }) => {
    await I.focusSegment("month")
    await I.type("03")
    await controls.bool("readOnly")
    await page.getByRole("button", { name: "Book" }).click()
    await seeSubmitted(page, "{}")
  })
})
