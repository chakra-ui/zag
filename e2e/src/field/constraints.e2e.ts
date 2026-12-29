import { FieldModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

/** Visible errors of every field on the page, in order */
const seeVisibleErrors = (page: Page, texts: string[]) =>
  expect(page.locator("[data-field-error-text]:not([hidden])")).toHaveText(texts)

const field = (page: Page, label: string) => new FieldModel({ page, label, exact: true })

test.describe("field / constraints", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/field/constraints")
  })

  test("shows the message that matches each native constraint", async ({ page }) => {
    const age = field(page, "Age")
    await age.fillControl("5")
    await field(page, "Website").fillControl("nope")
    await field(page, "Username").fillControl("Ab!")
    await age.focusControl()
    await seeVisibleErrors(page, [
      "Use lowercase letters, numbers, or underscores.",
      "You must be at least 13.",
      "Enter a full URL, like https://example.com",
    ])
  })
})
