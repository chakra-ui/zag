import { FieldModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

/** The example's option checkboxes, outside the field */
const toggleOption = (
  page: Page,
  name: "Disabled" | "Invalid" | "Required" | "Async validation" | "Dirty" | "Touched",
) => page.getByRole("checkbox", { name }).click()

let I: FieldModel

test.describe("field / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new FieldModel({ page })
    await page.goto("/field/controlled")
  })

  test("controlled props set dirty and touched without interacting", async ({ page }) => {
    await toggleOption(page, "Dirty")
    await I.seeIsDirty()

    await toggleOption(page, "Touched")
    await I.seeIsTouched()
  })

  test("a controlled value keeps what the user types", async () => {
    await I.fillControl("sage")
    await I.seeControlValue("sage")
    await I.seeIsFilled()
  })

  test("controlled props do not update from user input", async () => {
    await I.fillControl("sage")
    await I.blurControl()
    await I.dontSeeIsDirty()
    await I.dontSeeIsTouched()
  })
})
