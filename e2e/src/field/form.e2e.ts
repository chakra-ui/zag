import { FieldModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

/** Visible errors of every field on the page, in order */
const seeVisibleErrors = (page: Page, texts: string[]) =>
  expect(page.locator("[data-field-error-text]:not([hidden])")).toHaveText(texts)

const field = (page: Page, label: string) => new FieldModel({ page, label, exact: true })

test.describe("field / form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/field/form")
  })

  test("should have no accessibility violations", async ({ page }) => {
    await field(page, "Email").checkAccessibility()
    await field(page, "Password").checkAccessibility()
    await field(page, "Confirm password").checkAccessibility()
  })

  test("submit focuses the first invalid field", async ({ page, ui }) => {
    const email = field(page, "Email")
    await ui.clickButton("Create account")
    await email.seeIsFocused()
    await email.seeIsInvalid()
  })

  test("validate receives form values", async ({ page, ui }) => {
    const confirm = field(page, "Confirm password")
    await field(page, "Email").fillControl("sage@example.com")
    await field(page, "Password").fillControl("abcdefgh")
    await confirm.fillControl("abcdefgx")
    await ui.clickButton("Create account")
    await confirm.seeIsFocused()
    await seeVisibleErrors(page, ["Passwords don't match"])
  })

  test("server errors show until the value changes", async ({ page, ui }) => {
    const email = field(page, "Email")
    await email.fillControl("taken@example.com")
    await field(page, "Password").fillControl("abcdefgh")
    await field(page, "Confirm password").fillControl("abcdefgh")
    await ui.clickButton("Create account")
    await email.seeIsInvalid()
    await seeVisibleErrors(page, ["This email is already taken"])

    await email.fillControl("sage@example.com")
    await email.dontSeeIsInvalid()

    await ui.clickButton("Create account")
    await expect(page.getByTestId("status")).toHaveText("Submitted!")
  })

  test("server errors show again when the same error returns", async ({ page, ui }) => {
    const email = field(page, "Email")
    await email.fillControl("taken@example.com")
    await field(page, "Password").fillControl("abcdefgh")
    await field(page, "Confirm password").fillControl("abcdefgh")
    await ui.clickButton("Create account")
    await email.seeIsInvalid()

    await email.fillControl("taken@example.co")
    await email.fillControl("taken@example.com")
    await email.dontSeeIsInvalid()

    await ui.clickButton("Create account")
    await email.seeIsInvalid()
  })
})
