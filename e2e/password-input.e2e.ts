import { test } from "./_test"
import { PasswordInputModel } from "./models/password-input.model"

let I: PasswordInputModel

test.beforeEach(async ({ page }) => {
  I = new PasswordInputModel(page)
  await I.goto()
})

test("should have no accessibility violation", async () => {
  await I.checkAccessibility()
})

test("should toggle password visibility", async () => {
  await I.clickVisibilityTrigger()
  await I.canSeePassword()
  await I.clickVisibilityTrigger()
  await I.cantSeePassword()
})

test("visibility trigger conveys its state through its label, not aria-expanded", async () => {
  await I.seeVisibilityTriggerLabel("Show password")
  await I.clickVisibilityTrigger()
  await I.canSeePassword()
  await I.seeVisibilityTriggerLabel("Hide password")
})

test("should toggle password visibility when read-only", async () => {
  await I.controls.bool("readOnly")

  await I.clickVisibilityTrigger()
  await I.canSeePassword()

  await I.visibilityTrigger.focus()
  await I.pressKey("Enter")
  await I.cantSeePassword()
})

test("keyboard: toggle visibility from the trigger and keep focus on it", async () => {
  await I.input.focus()
  await I.pressKey("Tab")
  await I.seeVisibilityTriggerIsFocused()

  await I.pressKey("Enter")
  await I.canSeePassword()
  await I.seeVisibilityTriggerIsFocused()

  await I.pressKey("Space")
  await I.cantSeePassword()
  await I.seeVisibilityTriggerIsFocused()
})

test("pointer: keep focus in the input when it's already there", async () => {
  await I.input.focus()
  await I.clickVisibilityTrigger()
  await I.canSeePassword()
  await I.seeInputIsFocused()
})

test("pointer: don't move focus to the input when it isn't there", async () => {
  await I.clickVisibilityTrigger()
  await I.canSeePassword()
  await I.dontSeeInputIsFocused()
})

test("turn autocomplete off while the password is visible", async () => {
  await I.seeInputAutocomplete("current-password")
  await I.clickVisibilityTrigger()
  await I.seeInputAutocomplete("off")
  await I.clickVisibilityTrigger()
  await I.seeInputAutocomplete("current-password")
})

test("preserve caret position when toggling password visibility", async () => {
  await I.input.pressSequentially("123456")
  await I.input.press("ArrowLeft")
  await I.clickVisibilityTrigger()
  await I.caretIsAt(5)
  await I.clickVisibilityTrigger()
  await I.caretIsAt(5)
})

test("pointer: keep the selection when toggling password visibility", async () => {
  await I.typePassword("hunter2")
  await I.selectText({ start: 2, end: 4 })
  await I.clickVisibilityTrigger()
  await I.canSeePassword()
  await I.caretIsAt(2, 4)
  await I.clickVisibilityTrigger()
  await I.cantSeePassword()
  await I.caretIsAt(2, 4)
})

test("pointer: releasing outside the trigger doesn't toggle", async () => {
  await I.pressVisibilityTriggerAndReleaseOutside()
  await I.cantSeePassword()
})

test("screen reader: a click without a pointer toggles", async () => {
  await I.clickVisibilityTriggerVirtually()
  await I.canSeePassword()
  await I.dontSeeInputIsFocused()
})

test("the input is named by its label", async () => {
  await I.seeInputName("Password")
})

test("should have no accessibility violation while the password is visible", async () => {
  await I.clickVisibilityTrigger()
  await I.canSeePassword()
  await I.checkAccessibility()
})

test("a visible password is never spellchecked, corrected or capitalized", async () => {
  await I.clickVisibilityTrigger()
  await I.canSeePassword()
  await I.seeTypingAidsAreOff()
})

test("disabled: the trigger can't show the password", async () => {
  await I.controls.bool("disabled")
  await I.seeVisibilityTriggerIsDisabled()
  await I.clickVisibilityTriggerVirtually()
  await I.cantSeePassword()
})

test("visible by default: starts as a password field, then shows the text", async () => {
  await I.trackInputTypes()
  await I.goto("/password-input/default-visible")
  await I.canSeePassword()
  await I.seeInputTypes(["password", "text"])
})

test("visible by default: the trigger hides the password", async () => {
  await I.goto("/password-input/default-visible")
  await I.canSeePassword()
  await I.clickVisibilityTrigger()
  await I.cantSeePassword()
})

test.describe("password-input / form", () => {
  test.beforeEach(async () => {
    await I.goto("/password-input/form")
    await I.typePassword("hunter2")
  })

  test("Enter in the input submits under its name and doesn't show the password", async () => {
    await I.pressKey("Enter")
    await I.seeSubmittedFields("password")
    await I.cantSeePassword()
  })

  test("submitting hides a visible password", async () => {
    await I.clickVisibilityTrigger()
    await I.canSeePassword()
    await I.submitForm()
    await I.seeSubmittedFields("password")
    await I.cantSeePassword()
  })

  test("resetting hides a visible password", async () => {
    await I.clickVisibilityTrigger()
    await I.canSeePassword()
    await I.resetForm()
    await I.cantSeePassword()
  })
})
