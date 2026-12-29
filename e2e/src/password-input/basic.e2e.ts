import { PasswordInputModel } from "@zag-js/testing/playwright"
import type { Page } from "@playwright/test"
import { test, expect } from "../../_test"

let I: PasswordInputModel

const input = (page: Page) => page.locator("[data-password-input-input]")

const visibilityTrigger = (page: Page) => page.locator("[data-password-input-visibility-trigger]")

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

test("keyboard: announce the pressed state and keep focus and the toggle name", async () => {
  await I.seeVisibilityTriggerLabel("Show password")
  await I.dontSeeVisibilityTriggerIsPressed()
  await I.seeInputAutocomplete("current-password")
  await I.focusInput()
  await I.pressKey("Tab")
  await I.seeVisibilityTriggerIsFocused()

  await I.pressKey("Enter")
  await I.seePasswordIsVisible()
  await I.seeVisibilityTriggerLabel("Show password")
  await I.seeVisibilityTriggerIsPressed()
  await I.seeVisibilityTriggerIsFocused()
  await I.seeInputAutocomplete("off")

  await I.pressKey("Space")
  await I.dontSeePasswordIsVisible()
  await I.seeVisibilityTriggerLabel("Show password")
  await I.dontSeeVisibilityTriggerIsPressed()
  await I.seeVisibilityTriggerIsFocused()
  await I.seeInputAutocomplete("current-password")
})

test("pointer: keep focus in the input when it's already there", async () => {
  await I.focusInput()
  await I.clickVisibilityTrigger()
  await I.seePasswordIsVisible()
  await I.seeInputIsFocused()
})

test("pointer: don't move focus to the input when it isn't there", async () => {
  await I.clickVisibilityTrigger()
  await I.seePasswordIsVisible()
  await I.dontSeeInputIsFocused()
})

test("preserve caret position when toggling password visibility", async () => {
  await I.focusInput()
  await I.type("123456")
  await I.pressKey("ArrowLeft")
  await I.clickVisibilityTrigger()
  await I.seeInputSelection({ start: 5, end: 5 })
  await I.clickVisibilityTrigger()
  await I.seeInputSelection({ start: 5, end: 5 })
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

test("pointer: keep the selection when toggling password visibility", async ({ page }) => {
  await I.focusInput()
  await I.type("hunter2")
  await input(page).evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 4))
  await I.clickVisibilityTrigger()
  await I.seePasswordIsVisible()
  await I.seeInputSelection({ start: 2, end: 4 })
  await I.clickVisibilityTrigger()
  await I.dontSeePasswordIsVisible()
  await I.seeInputSelection({ start: 2, end: 4 })
})

test("pointer: releasing outside the trigger doesn't toggle", async ({ page }) => {
  await visibilityTrigger(page).hover()
  await page.mouse.down()
  await page.mouse.move(0, 0)
  await page.mouse.up()
  await I.dontSeePasswordIsVisible()
})

test("screen reader: a click without a pointer toggles", async ({ page }) => {
  await visibilityTrigger(page).dispatchEvent("click")
  await I.seePasswordIsVisible()
  await I.dontSeeInputIsFocused()
})

test("the input is named by its label", async ({ page }) => {
  await expect(input(page)).toHaveAccessibleName("Password")
})

test("should have no accessibility violation while the password is visible", async () => {
  await I.clickVisibilityTrigger()
  await I.seePasswordIsVisible()
  await I.checkAccessibility()
})

test("a visible password is never spellchecked, corrected or capitalized", async ({ page }) => {
  await I.clickVisibilityTrigger()
  await I.seePasswordIsVisible()
  await expect(input(page)).toHaveAttribute("spellcheck", "false")
  await expect(input(page)).toHaveAttribute("autocorrect", "off")
  await expect(input(page)).toHaveAttribute("autocapitalize", /^(off|none)$/)
})

test("hiding the page hides a visible password", async ({ page }) => {
  await I.clickVisibilityTrigger()
  await I.seePasswordIsVisible()
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pagehide")))
  await I.dontSeePasswordIsVisible()
})
