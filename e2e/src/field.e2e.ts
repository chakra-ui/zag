import { FieldModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"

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
const seeValidateCalls = (page: Page, count: number) =>
  expect(page.getByTestId("validate-calls")).toHaveText(`Checks: ${count}`)

/** Visible errors of every field on the page, in order */
const seeVisibleErrors = (page: Page, texts: string[]) =>
  expect(page.locator("[data-field-error-text]:not([hidden])")).toHaveText(texts)

const field = (page: Page, label: string) => new FieldModel({ page, label, exact: true })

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
  })

  test.describe("basic", () => {
    test.beforeEach(async ({ page }) => {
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

  test.describe("controlled dirty / touched", () => {
    test.beforeEach(async ({ page }) => {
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

  test.describe("validation modes", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/field/validation")
    })

    test("onSubmit: custom error stays hidden while typing, blocks submit, surfaces on submit", async ({
      page,
      ui,
    }) => {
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

  test.describe("debounced validation", () => {
    test.beforeEach(async ({ page }) => {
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

  test.describe("select", () => {
    test.beforeEach(async ({ page }) => {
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

  test.describe("composite select keyboard navigation", () => {
    test.skip(!!process.env.FRAMEWORK && process.env.FRAMEWORK !== "react", "React field examples")

    const examples = [
      { route: "composite", fieldId: "select-field", key: "Enter" },
      { route: "values", fieldId: "multi-select-field", key: "Space" },
    ]

    for (const { route, fieldId, key } of examples) {
      test(`selects the next framework with ${key} on /field/${route}`, async ({ page }) => {
        await page.goto(`/field/${route}`)
        const trigger = page.getByTestId(fieldId).getByRole("combobox")
        const highlighted = page.locator("[data-select-item][data-highlighted]")

        await trigger.press("ArrowDown")
        await expect(highlighted).toHaveText("React")
        await page.keyboard.press("ArrowDown")
        await expect(highlighted).toHaveText("Solid")
        await page.keyboard.press(key)
        await expect(trigger).toHaveText("Solid")
      })
    }
  })

  test.describe("custom messages", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/field/custom-messages")
    })

    test("maps native failures to custom messages per validity key", async () => {
      // dirty the field so valueMissing is no longer suppressed, then empty + blur (onBlur mode)
      await I.fillControl("a")
      await I.fillControl("")
      await I.blurControl()
      await I.seeError("Please enter your website URL.")
      await I.seeControlIsDescribedByError()

      await I.fillControl("not a url")
      await I.blurControl()
      await I.seeError("Enter a full URL, like https://example.com")
      await I.seeControlIsDescribedByError()

      await I.fillControl("https://example.com")
      await I.blurControl()
      await I.dontSeeError()
      await I.dontSeeControlIsDescribedByError()
    })
  })

  test.describe("item", () => {
    const amount = (page: Page) => page.getByPlaceholder("0.00")
    const currency = (page: Page) => page.getByRole("combobox", { name: "Currency" })

    test.beforeEach(async ({ page }) => {
      await page.goto("/field/item")
    })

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

  test.describe("textarea", () => {
    test.beforeEach(async ({ page }) => {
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

  test.describe("form", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/field/form")
    })

    test("should have no accessibility violations", async ({ page }) => {
      await field(page, "Email").checkAccessibility()
      await field(page, "Password").checkAccessibility()
      await field(page, "Confirm password").checkAccessibility()
    })

    test("submit focuses the first invalid field", async ({ page, ui }) => {
      const email = field(page, "Email")
      await ui.clickButton("Create account")
      await email.seeIsFocused()
      await email.seeIsInvalid()
    })

    test("validate receives form values", async ({ page, ui }) => {
      const confirm = field(page, "Confirm password")
      await field(page, "Email").fillControl("sage@example.com")
      await field(page, "Password").fillControl("abcdefgh")
      await confirm.fillControl("abcdefgx")
      await ui.clickButton("Create account")
      await confirm.seeIsFocused()
      await seeVisibleErrors(page, ["Passwords don't match"])
    })

    test("server errors show until the value changes", async ({ page, ui }) => {
      const email = field(page, "Email")
      await email.fillControl("taken@example.com")
      await field(page, "Password").fillControl("abcdefgh")
      await field(page, "Confirm password").fillControl("abcdefgh")
      await ui.clickButton("Create account")
      await email.seeIsInvalid()
      await seeVisibleErrors(page, ["This email is already taken"])

      await email.fillControl("sage@example.com")
      await email.dontSeeIsInvalid()

      await ui.clickButton("Create account")
      await expect(page.getByTestId("status")).toHaveText("Submitted!")
    })

    test("server errors show again when the same error returns", async ({ page, ui }) => {
      const email = field(page, "Email")
      await email.fillControl("taken@example.com")
      await field(page, "Password").fillControl("abcdefgh")
      await field(page, "Confirm password").fillControl("abcdefgh")
      await ui.clickButton("Create account")
      await email.seeIsInvalid()

      await email.fillControl("taken@example.co")
      await email.fillControl("taken@example.com")
      await email.dontSeeIsInvalid()

      await ui.clickButton("Create account")
      await email.seeIsInvalid()
    })
  })

  test.describe("constraints", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/field/constraints")
    })

    test("shows the message that matches each native constraint", async ({ page }) => {
      const age = field(page, "Age")
      await age.fillControl("5")
      await field(page, "Website").fillControl("nope")
      await field(page, "Username").fillControl("Ab!")
      await age.focusControl()
      await seeVisibleErrors(page, [
        "Use lowercase letters, numbers, or underscores.",
        "You must be at least 13.",
        "Enter a full URL, like https://example.com",
      ])
    })
  })

  test.describe("schema", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/field/schema")
    })

    test("lists every schema error", async ({ page }) => {
      const password = field(page, "Password")
      await password.fillControl("abc")
      await expect(page.locator("[data-field-error-text] li")).toHaveText([
        "At least 8 characters",
        "One uppercase letter",
        "One number",
      ])

      await password.fillControl("Abcdefg1")
      await password.dontSeeIsInvalid()
    })
  })

  test.describe("custom control", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/field/custom-control")
    })

    test("labels the control and uses aria state", async ({ page }) => {
      const control = page.getByRole("textbox", { name: "Bio" })
      await expect(control).toHaveAttribute("aria-describedby", /helper-text/)

      await control.click()
      await I.type("x".repeat(45))
      await expect(control).toHaveAttribute("aria-invalid", "true")

      await page.getByLabel("Disabled", { exact: true }).check()
      await expect(control).toHaveAttribute("aria-disabled", "true")
      await expect(control).not.toHaveAttribute("disabled")
    })
  })
})
