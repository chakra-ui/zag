import { PasswordInputModel } from "@zag-js/testing/playwright"
import type { Page } from "@playwright/test"
import { test, expect } from "../_test"

let I: PasswordInputModel

const input = (page: Page) => page.locator("[data-password-input-input]")
const visibilityTrigger = (page: Page) => page.locator("[data-password-input-visibility-trigger]")

/** Records each `type` the input goes through. Call before loading the page */
async function trackInputTypes(page: Page) {
  await page.addInitScript((selector) => {
    const types: string[] = []
    ;(window as any).__inputTypes = types
    const add = (type: string | null) => {
      if (type && type !== types.at(-1)) types.push(type)
    }
    new MutationObserver((records) => {
      const changes = records.filter(({ target }) => (target as Element).matches(selector))
      for (const { oldValue } of changes) add(oldValue)
      if (changes.length) add((changes[0].target as HTMLInputElement).type)
    }).observe(document, { subtree: true, attributeFilter: ["type"], attributeOldValue: true })
  }, "[data-password-input-input]")
}

async function seeInputTypes(page: Page, types: string[]) {
  await expect.poll(() => page.evaluate(() => (window as any).__inputTypes)).toEqual(types)
}

/** Presses a key as if Caps Lock were on or off, which Playwright can't switch itself */
async function pressKeyWithCapsLock(page: Page, capsLock: boolean) {
  await input(page).evaluate((el, capsLock) => {
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "a", modifierCapsLock: capsLock, bubbles: true }))
  }, capsLock)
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

test("pointer: keep the selection when toggling password visibility", async ({ page }) => {
  await I.focusInput()
  await I.type("hunter2")
  await input(page).evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 4))
  await I.clickVisibilityTrigger()
  await I.seePasswordIsVisible()
  await I.seeInputSelection(2, 4)
  await I.clickVisibilityTrigger()
  await I.dontSeePasswordIsVisible()
  await I.seeInputSelection(2, 4)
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

test("visible by default: starts as a password field, then shows the text", async ({ page }) => {
  await trackInputTypes(page)
  await page.goto("/password-input/default-visible")
  await I.seePasswordIsVisible()
  await seeInputTypes(page, ["password", "text"])
})

test("visible by default: the trigger hides the password", async ({ page }) => {
  await page.goto("/password-input/default-visible")
  await I.seePasswordIsVisible()
  await I.clickVisibilityTrigger()
  await I.dontSeePasswordIsVisible()
})

test.describe("password-input / caps lock", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/password-input/caps-lock")
    await I.focusInput()
  })

  test("warns while Caps Lock is on", async ({ page }) => {
    await pressKeyWithCapsLock(page, true)
    await expect(page.getByText("Caps Lock is on")).toBeVisible()
    await pressKeyWithCapsLock(page, false)
    await expect(page.getByText("Caps Lock is on")).toBeHidden()
  })

  test("the warning goes away when the input loses focus", async ({ page }) => {
    await pressKeyWithCapsLock(page, true)
    await expect(page.getByText("Caps Lock is on")).toBeVisible()
    await I.pressKey("Tab")
    await expect(page.getByText("Caps Lock is on")).toBeHidden()
  })

  test("a click into the input warns before any key", async ({ page }) => {
    await input(page).evaluate((el) => {
      el.dispatchEvent(new PointerEvent("pointerdown", { modifierCapsLock: true, bubbles: true }))
    })
    await expect(page.getByText("Caps Lock is on")).toBeVisible()
  })
})

test.describe("password-input / form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/password-input/form")
    await I.focusInput()
    await I.type("hunter2")
  })

  test("Enter in the input submits under its name and doesn't show the password", async ({ page }) => {
    await I.pressKey("Enter")
    await expect(page.getByText('"password": "•••• (7 characters)"')).toBeVisible()
    await I.dontSeePasswordIsVisible()
  })

  test("submitting hides a visible password", async ({ page }) => {
    await I.clickVisibilityTrigger()
    await I.seePasswordIsVisible()
    await page.getByRole("button", { name: "Save password" }).click()
    await expect(page.getByText('"password": "•••• (7 characters)"')).toBeVisible()
    await I.dontSeePasswordIsVisible()
  })

  test("resetting hides a visible password", async ({ page }) => {
    await I.clickVisibilityTrigger()
    await I.seePasswordIsVisible()
    await page.getByRole("button", { name: "Reset" }).click()
    await I.dontSeePasswordIsVisible()
  })
})
