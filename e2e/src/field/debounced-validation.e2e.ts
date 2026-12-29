import { FieldModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeValidating = (page: Page) => expect(page.getByTestId("validating")).toBeVisible()

const seeValidateCalls = (page: Page, count: number) =>
  expect(page.getByTestId("validate-calls")).toHaveText(`Checks: ${count}`)

let I: FieldModel

test.describe("field / debounced validation", () => {
  test.beforeEach(async ({ page }) => {
    I = new FieldModel({ page })
    await page.goto("/field/debounced-validation")
  })

  test("validate waits for typing to pause, then runs once", async ({ page }) => {
    await page.locator("[data-field-control]").pressSequentially("taken@example.com", { delay: 40 })
    await I.dontSeeError()
    await seeValidating(page)
    await seeValidateCalls(page, 0)

    await I.seeError("This email is already taken")
    await seeValidateCalls(page, 1)
  })
})
