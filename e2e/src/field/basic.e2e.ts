import { FieldModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

/** The example's option checkboxes, outside the field */
const toggleOption = (
  page: Page,
  name: "Disabled" | "Invalid" | "Required" | "Async validation" | "Dirty" | "Touched",
) => page.getByRole("checkbox", { name }).click()

async function seePristine(I: FieldModel) {
  await I.dontSeeIsTouched()
  await I.dontSeeIsDirty()
  await I.dontSeeIsFilled()
  await I.dontSeeIsInvalid()
  await I.dontSeeIsValid()
  await I.dontSeeError()
}

let I: FieldModel

test.describe("field", () => {
  test.beforeEach(async ({ page }) => {
    I = new FieldModel({ page })
    await page.goto("/field/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("label points to the control", async () => {
    await I.seeControlIsLabelled()
  })

  test("starts pristine: no interaction or validity attributes", async () => {
    await seePristine(I)
  })

  test("data-attribute lifecycle: pristine → focused → dirty/filled → touched", async () => {
    await I.focusControl()
    await I.seeIsFocused()

    await I.fillControl("sage")
    await I.seeIsDirty()
    await I.seeIsFilled()

    await I.blurControl()
    await I.seeIsTouched()
    await I.dontSeeIsFocused()
  })

  test("required empty field errors at submit, not before", async ({ ui }) => {
    await I.focusControl()
    await I.blurControl()
    // pristine + empty: valueMissing is suppressed until submit forces it
    await I.dontSeeError()

    await ui.clickButton("Submit")
    await I.seeError("Please fill out this field.")
    await I.seeIsInvalid()
    await I.seeControlIsDescribedByError()
  })

  test("typing after a submit attempt revalidates live", async ({ ui }) => {
    await ui.clickButton("Submit")
    await I.seeError()

    await I.fillControl("sage")
    await I.dontSeeError()
    await I.seeIsValid()
    await I.dontSeeControlIsDescribedByError()
  })

  test("form reset restores the pristine state", async ({ ui }) => {
    await I.fillControl("sage")
    await I.blurControl()
    await ui.clickButton("Submit")
    await ui.clickButton("Reset")
    await seePristine(I)
  })

  test("controlled invalid prop marks the field invalid without errors", async ({ page }) => {
    await toggleOption(page, "Invalid")
    await I.seeIsInvalid()
    await I.seeError("Field is invalid")
  })

  test("disabled field hides the error and drops validity", async ({ page, ui }) => {
    await ui.clickButton("Submit")
    await I.seeError()

    await toggleOption(page, "Disabled")
    await I.dontSeeError()
    await I.dontSeeIsInvalid()
    await I.seeIsDisabled()
  })
})
