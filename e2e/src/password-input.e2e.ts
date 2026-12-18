import { PasswordInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { getCaret } from "../_utils"

let I: PasswordInputModel

async function seeCaretAt(page: Page, position: number) {
  const caret = await getCaret(page.getByLabel("Password", { exact: true }))
  expect(caret.start).toBe(position)
  expect(caret.end).toBe(position)
}

test.beforeEach(async ({ page }) => {
  I = new PasswordInputModel({ page })
  await page.goto("/password-input/basic")
})

test("should have no accessibility violation", async () => {
  await I.checkAccessibility()
})

test("should toggle password visibility", async () => {
  await I.clickVisibilityTrigger()
  await I.seePasswordIsVisible()
  await I.clickVisibilityTrigger()
  await I.dontSeePasswordIsVisible()
})

test("keyboard: announce the pressed state and keep focus and the toggle name", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Show password", exact: true })
  const input = page.getByLabel("Password", { exact: true })
  await expect(trigger).toHaveAttribute("aria-pressed", "false")
  await expect(trigger).not.toHaveAttribute("aria-expanded")
  await expect(input).toHaveAttribute("autocomplete", "current-password")
  await I.focusInput()
  await I.pressKey("Tab")
  await expect(trigger).toBeFocused()

  await I.pressKey("Enter")
  await I.seePasswordIsVisible()
  await expect(trigger).toHaveAttribute("aria-pressed", "true")
  await expect(trigger).toBeFocused()
  await expect(input).toHaveAttribute("autocomplete", "off")

  await I.pressKey("Space")
  await I.dontSeePasswordIsVisible()
  await expect(trigger).toHaveAttribute("aria-pressed", "false")
  await expect(trigger).toBeFocused()
  await expect(input).toHaveAttribute("autocomplete", "current-password")
})

test("restores the new-password hint and keeps the custom toggle name", async ({ page }) => {
  await page.goto("/password-input/confirm-password")
  const input = page.getByLabel("Confirm password", { exact: true })
  const trigger = page.getByRole("button", { name: "Show confirmation", exact: true })
  await expect(input).toHaveAttribute("autocomplete", "new-password")
  await trigger.click()
  await expect(trigger).toHaveAttribute("aria-pressed", "true")
  await expect(input).toHaveAttribute("autocomplete", "off")
  await trigger.click()
  await expect(trigger).toHaveAttribute("aria-pressed", "false")
  await expect(input).toHaveAttribute("autocomplete", "new-password")
})

test("pointer: keep focus in the input after toggling", async () => {
  await I.clickVisibilityTrigger()
  await I.seePasswordIsVisible()
  await I.seeInputIsFocused()
})

test("preserve caret position when toggling password visibility", async ({ page }) => {
  await I.focusInput()
  await I.type("123456")
  await I.pressKey("ArrowLeft")
  await I.clickVisibilityTrigger()
  await seeCaretAt(page, 5)
  await I.clickVisibilityTrigger()
  await seeCaretAt(page, 5)
})

test("read-only: still toggles password visibility", async ({ controls }) => {
  await controls.bool("readOnly")
  await I.clickVisibilityTrigger()
  await I.seePasswordIsVisible()
  await I.clickVisibilityTrigger()
  await I.dontSeePasswordIsVisible()
})

test("disabled: does not toggle password visibility", async ({ controls }) => {
  await controls.bool("disabled")
  await I.clickVisibilityTrigger({ force: true })
  await I.dontSeePasswordIsVisible()
})
