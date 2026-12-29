import { FieldModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

/** The example's validation mode select, outside the field */
const setMode = (page: Page, mode: "onSubmit" | "onBlur" | "onChange") =>
  page.locator(".options select").selectOption(mode)

/** The example's option checkboxes, outside the field */
const toggleOption = (
  page: Page,
  name: "Disabled" | "Invalid" | "Required" | "Async validation" | "Dirty" | "Touched",
) => page.getByRole("checkbox", { name }).click()

const seeSubmitted = (page: Page) => expect(page.getByTestId("submitted")).toBeVisible()

const dontSeeSubmitted = (page: Page) => expect(page.getByTestId("submitted")).toBeHidden()

const seeValidating = (page: Page) => expect(page.getByTestId("validating")).toBeVisible()

let I: FieldModel

test.describe("field / validation modes", () => {
  test.beforeEach(async ({ page }) => {
    I = new FieldModel({ page })
    await page.goto("/field/validation")
  })

  test("onSubmit: custom error stays hidden while typing, blocks submit, surfaces on submit", async ({ page, ui }) => {
    await I.fillControl("taken@example.com")
    await I.dontSeeError()

    await ui.clickButton("Submit")
    await dontSeeSubmitted(page)
    await I.seeError("This email is already taken")

    await I.fillControl("free@example.com")
    await I.dontSeeError()

    await ui.clickButton("Submit")
    await seeSubmitted(page)
  })

  test("onBlur: error commits when the control loses focus", async ({ page }) => {
    await setMode(page, "onBlur")
    await I.fillControl("taken@example.com")
    await I.dontSeeError()

    await I.blurControl()
    await I.seeError("This email is already taken")
  })

  test("onBlur: pristine empty required field is not flagged, dirtied one is", async ({ page }) => {
    await setMode(page, "onBlur")
    await I.focusControl()
    await I.blurControl()
    await I.dontSeeError()

    await I.fillControl("a")
    await I.fillControl("")
    await I.blurControl()
    await I.seeError("Please fill out this field.")
  })

  test("onChange: error appears while typing", async ({ page }) => {
    await setMode(page, "onChange")
    await I.fillControl("taken@example.com")
    await I.seeError("This email is already taken")

    await I.fillControl("free@example.com")
    await I.dontSeeError()
  })

  test("valid indicator reflects tri-state validity: pristine shows neither", async ({ page }) => {
    await I.dontSeeIndicator("valid")

    await setMode(page, "onChange")
    await I.fillControl("free@example.com")
    await I.seeIndicator("valid")

    await I.fillControl("taken@example.com")
    await I.dontSeeIndicator("valid")
  })

  test("async validate resolves and stale results are discarded", async ({ page }) => {
    await setMode(page, "onChange")
    await toggleOption(page, "Async validation")

    await I.fillControl("taken@example.com")
    await seeValidating(page)
    await I.seeError("This email is already taken")

    // a newer value supersedes the in-flight validation
    await I.fillControl("taken@example.com")
    await I.fillControl("free@example.com")
    await I.dontSeeError()
    await I.dontSeeIsInvalid()
  })
})
