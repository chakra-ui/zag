import { FieldsetModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

/** The example's option checkboxes, outside the fieldset */
const toggleOption = (page: Page, name: string) => page.getByRole("checkbox", { name }).click()

const clickOption = (page: Page, label: string) => page.getByLabel(label, { exact: true }).click()

const seeOptionIsFocused = (page: Page, label: string) => expect(page.getByLabel(label, { exact: true })).toBeFocused()

const fieldInput = (page: Page) => page.locator("[data-field-control]")

async function seeFieldInputIsDisabled(page: Page) {
  await expect(fieldInput(page)).toBeDisabled()
  await expect(fieldInput(page)).toHaveAttribute("data-disabled", "")
}

async function dontSeeFieldInputIsDisabled(page: Page) {
  await expect(fieldInput(page)).toBeEnabled()
  await expect(fieldInput(page)).not.toHaveAttribute("data-disabled")
}

const input = (page: Page, name: string) => page.locator(`input[name="${name}"]`).first()

const seeInputIsDisabled = (page: Page, name: string) => expect(input(page, name)).toHaveAttribute("data-disabled", "")

const dontSeeInputIsDisabled = (page: Page, name: string) =>
  expect(input(page, name)).not.toHaveAttribute("data-disabled")

const checkbox = (page: Page) => page.locator("[data-checkbox-root]")

const seeCheckboxIsDisabled = (page: Page) => expect(checkbox(page)).toHaveAttribute("data-disabled", "")

const dontSeeCheckboxIsDisabled = (page: Page) => expect(checkbox(page)).not.toHaveAttribute("data-disabled")

let I: FieldsetModel

test.describe("fieldset", () => {
  test.beforeEach(async ({ page }) => {
    I = new FieldsetModel({ page })
    await page.goto("/fieldset/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("legend labels the fieldset", async () => {
    await I.seeIsLabelled()
  })

  test("disabling the fieldset cascades to the field inside", async ({ page }) => {
    await I.dontSeeIsDisabled()
    await dontSeeFieldInputIsDisabled(page)

    await toggleOption(page, "Disabled")
    await I.seeIsDisabled()
    // DOM-based inheritance: the field machine picks it up from <fieldset disabled>
    await seeFieldInputIsDisabled(page)

    await toggleOption(page, "Disabled")
    await I.dontSeeIsDisabled()
    await dontSeeFieldInputIsDisabled(page)
  })

  test("invalid shows the fieldset error without leaking into the field", async ({ page }) => {
    await I.dontSeeErrorText()
    await I.dontSeeIsDescribedByErrorText()

    await toggleOption(page, "Invalid")
    await I.seeErrorText()
    await I.seeIsDescribedByErrorText()
    await expect(fieldInput(page)).not.toHaveAttribute("data-invalid")
    await I.seeControlsAreDescribedByErrorText()

    await toggleOption(page, "Invalid")
    await I.dontSeeErrorText()
  })
})

test.describe("fieldset / groups", () => {
  let plan: FieldsetModel
  let notify: FieldsetModel

  test.beforeEach(async ({ page }) => {
    plan = new FieldsetModel({ page, label: "Plan" })
    notify = new FieldsetModel({ page, label: "Notify me by" })
    await page.goto("/fieldset/groups")
  })

  test("should have no accessibility violations", async () => {
    await plan.checkAccessibility()
    await notify.checkAccessibility()
  })

  test("blocked submit marks the groups invalid and describes every option", async ({ page, ui }) => {
    await plan.dontSeeControlsAreDescribedByErrorText()

    await ui.clickButton("Save")
    await plan.seeIsInvalid()
    await notify.seeIsInvalid()
    await plan.seeControlsAreDescribedByErrorText()
    await notify.seeControlsAreDescribedByErrorText()
    await seeOptionIsFocused(page, "Free")
  })

  test("choosing an option clears only its group", async ({ page, ui }) => {
    await ui.clickButton("Save")
    await clickOption(page, "Pro")

    await plan.dontSeeIsInvalid()
    await plan.dontSeeControlsAreDescribedByErrorText()
    await notify.seeIsInvalid()
  })
})

test.describe("fieldset / nested", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/fieldset/nested")
  })

  test("outer disabled cascades through the inner fieldset", async ({ page }) => {
    await toggleOption(page, "Disable shipping")
    await seeInputIsDisabled(page, "recipient")
    await seeInputIsDisabled(page, "street")
    await seeCheckboxIsDisabled(page)

    await toggleOption(page, "Disable shipping")
    await dontSeeInputIsDisabled(page, "recipient")
    await dontSeeInputIsDisabled(page, "street")
    await dontSeeCheckboxIsDisabled(page)
  })

  test("inner disabled only affects its own fields", async ({ page }) => {
    await toggleOption(page, "Disable address")
    await dontSeeInputIsDisabled(page, "recipient")
    await seeInputIsDisabled(page, "street")
    await seeCheckboxIsDisabled(page)

    await toggleOption(page, "Disable shipping")
    await toggleOption(page, "Disable address")
    await seeInputIsDisabled(page, "street")

    await toggleOption(page, "Disable shipping")
    await dontSeeInputIsDisabled(page, "street")
    await dontSeeCheckboxIsDisabled(page)
  })
})
