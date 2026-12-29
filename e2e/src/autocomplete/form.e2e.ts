import { AutocompleteModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const resetForm = (page: Page) => page.locator("form").evaluate((form: HTMLFormElement) => form.reset())

let I: AutocompleteModel

test.describe("autocomplete / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("a reset clears the typed text", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("ca")

    await resetForm(page)

    await I.seeInputValue("")
    await expect(page.getByTestId("output")).toContainText(`value: ""`)
  })

  test("a reset clears text still being composed", async ({ page }) => {
    await I.focusInput()
    await I.setComposition("ca")

    await resetForm(page)

    await I.seeInputValue("")
  })
})
