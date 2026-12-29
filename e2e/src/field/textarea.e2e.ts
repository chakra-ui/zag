import { FieldModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: FieldModel

test.describe("field / textarea", () => {
  test.beforeEach(async ({ page }) => {
    I = new FieldModel({ page })
    await page.goto("/field/textarea-autoresize")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("wires the same field state to a textarea control", async () => {
    await I.fillControl("x".repeat(120))
    await I.seeError("Keep it under 100 characters")
    await I.seeIsInvalid()

    await I.fillControl("short bio")
    await I.dontSeeError()
    await I.seeIsValid()
  })
})
