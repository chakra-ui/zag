import { CheckboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

test.describe("checkbox / states", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/checkbox/states")
  })

  test("should have no accessibility violation", async ({ page }) => {
    const I = new CheckboxModel({ page, text: "Read-only" })
    await I.checkAccessibility()

    const invalid = new CheckboxModel({ page, text: "Invalid" })
    await invalid.checkAccessibility()
  })

  test("[readOnly] can be focused but not changed", async ({ page }) => {
    const I = new CheckboxModel({ page, text: "Read-only" })
    await I.seeIsReadOnly()
    await I.seeIsChecked()

    await I.click()
    await I.seeIsChecked()

    await I.clickLabel()
    await I.seeIsChecked()

    await I.focus()
    await I.seeIsFocused()

    await I.pressKey("Space")
    await I.seeIsChecked()
  })

  test("[disabled] stays checked when clicked", async ({ page }) => {
    const I = new CheckboxModel({ page, text: "Disabled and checked" })
    await I.seeIsDisabled()

    await I.click({ force: true })
    await I.seeIsChecked()
  })

  test("[invalid] is marked invalid and can still be changed", async ({ page }) => {
    const I = new CheckboxModel({ page, text: "Invalid" })
    await I.seeIsInvalid()

    await I.click()
    await I.seeIsChecked()
  })

  test("an indeterminate default becomes checked, then unchecked", async ({ page }) => {
    const I = new CheckboxModel({ page, text: "Indeterminate" })
    await I.seeIsIndeterminate()
    await I.seeIndicator()

    await I.click()
    await I.seeIsChecked()

    await I.click()
    await I.seeIsUnchecked()
    await I.dontSeeIndicator()
  })
})
