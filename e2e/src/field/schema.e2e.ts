import { FieldModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const field = (page: Page, label: string) => new FieldModel({ page, label, exact: true })

test.describe("field / schema", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/field/schema")
  })

  test("lists every schema error", async ({ page }) => {
    const password = field(page, "Password")
    await password.fillControl("abc")
    await expect(page.locator("[data-field-error-text] li")).toHaveText([
      "At least 8 characters",
      "One uppercase letter",
      "One number",
    ])

    await password.fillControl("Abcdefg1")
    await password.dontSeeIsInvalid()
  })
})
