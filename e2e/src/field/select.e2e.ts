import { FieldModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: FieldModel

test.describe("field / select", () => {
  test.beforeEach(async ({ page }) => {
    I = new FieldModel({ page })
    await page.goto("/field/select")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("required empty select errors on submit and recovers on change", async ({ page, ui }) => {
    await ui.clickButton("Submit")
    await I.seeError()
    await I.seeIsInvalid()

    await page.locator("select[data-field-control]").selectOption("svelte")
    await I.dontSeeError()
    await I.seeIsValid()
    await I.seeIsFilled()
  })
})
