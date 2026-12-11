import { PasswordInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { getCaret } from "../_utils"

let I: PasswordInputModel

const visibilityTrigger = (page: Page) => page.locator("[data-password-input-visibility-trigger]")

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

test("visibility trigger conveys its state through its label, not aria-expanded", async ({ page }) => {
  await I.seeVisibilityTriggerLabel("Show password")
  await expect(visibilityTrigger(page)).not.toHaveAttribute("aria-expanded")
  await I.clickVisibilityTrigger()
  await I.seePasswordIsVisible()
  await I.seeVisibilityTriggerLabel("Hide password")
  await expect(visibilityTrigger(page)).not.toHaveAttribute("aria-expanded")
})

test("keyboard: toggle visibility from the trigger and keep focus on it", async () => {
  await I.focusInput()
  await I.pressKey("Tab")
  await I.seeVisibilityTriggerIsFocused()

  await I.pressKey("Enter")
  await I.seePasswordIsVisible()
  await I.seeVisibilityTriggerIsFocused()

  await I.pressKey("Space")
  await I.dontSeePasswordIsVisible()
  await I.seeVisibilityTriggerIsFocused()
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
