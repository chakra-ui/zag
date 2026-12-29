import { FieldModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: FieldModel

test.describe("field / item", () => {
  test.beforeEach(async ({ page }) => {
    I = new FieldModel({ page })
    await page.goto("/field/item")
  })

  const amount = (page: Page) => page.getByPlaceholder("0.00")

  const currency = (page: Page) => page.getByRole("combobox", { name: "Currency" })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("label points at the target item, not the sibling", async ({ page }) => {
    await I.seeControlIsLabelled()
    const labelFor = await page.locator("[data-field-label]").getAttribute("for")
    const amountId = await amount(page).getAttribute("id")
    const currencyId = await currency(page).getAttribute("id")
    expect(labelFor).toBe(amountId)
    expect(currencyId).not.toBe(amountId)
  })

  test("required empty amount errors on submit; currency change does not dirty the field", async ({ page, ui }) => {
    await currency(page).selectOption("EUR")
    await I.dontSeeError()
    await I.dontSeeIsDirty()

    await ui.clickButton("Submit")
    await I.seeError()
    await I.seeIsInvalid()
    await expect(currency(page)).toHaveAttribute("aria-invalid", "true")

    await I.fillControl("12")
    await I.dontSeeError()
    await I.seeIsValid()
  })
})
