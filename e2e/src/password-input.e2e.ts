import { PasswordInputModel } from "@zag-js/testing/playwright"
import { test } from "../_test"

let I: PasswordInputModel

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
  await I.seeVisibilityTriggerPressed(false)
  await I.seeInputAutocomplete("current-password")
  await I.focusInput()
  await I.pressKey("Tab")
  await I.seeVisibilityTriggerIsFocused()

  await I.pressKey("Enter")
  await I.seePasswordIsVisible()
  await I.seeVisibilityTriggerLabel("Show password")
  await I.seeVisibilityTriggerPressed(true)
  await I.seeVisibilityTriggerIsFocused()
  await I.seeInputAutocomplete("off")

  await I.pressKey("Space")
  await I.dontSeePasswordIsVisible()
  await I.seeVisibilityTriggerLabel("Show password")
  await I.seeVisibilityTriggerPressed(false)
  await I.seeVisibilityTriggerIsFocused()
  await I.seeInputAutocomplete("current-password")
})

test("restores the new-password hint and keeps the custom toggle name", async ({ page }) => {
  await page.goto("/password-input/confirm-password")
  const confirmation = new PasswordInputModel({ page, label: "Confirm password", exact: true })
  await confirmation.seeVisibilityTriggerLabel("Show confirmation")
  await confirmation.seeInputAutocomplete("new-password")
  await confirmation.clickVisibilityTrigger()
  await confirmation.seeVisibilityTriggerLabel("Show confirmation")
  await confirmation.seeVisibilityTriggerPressed(true)
  await confirmation.seeInputAutocomplete("off")
  await confirmation.clickVisibilityTrigger()
  await confirmation.seeVisibilityTriggerLabel("Show confirmation")
  await confirmation.seeVisibilityTriggerPressed(false)
  await confirmation.seeInputAutocomplete("new-password")
})

test("pointer: keep focus in the input after toggling", async () => {
  await I.clickVisibilityTrigger()
  await I.seePasswordIsVisible()
  await I.seeInputIsFocused()
})

test("preserve caret position when toggling password visibility", async () => {
  await I.focusInput()
  await I.type("123456")
  await I.pressKey("ArrowLeft")
  await I.clickVisibilityTrigger()
  await I.seeInputSelection(5, 5)
  await I.clickVisibilityTrigger()
  await I.seeInputSelection(5, 5)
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
