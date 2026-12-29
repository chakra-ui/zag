import { PasswordInputModel } from "@zag-js/testing/playwright"
import type { Page } from "@playwright/test"
import { test, expect } from "../../_test"

let I: PasswordInputModel

const input = (page: Page) => page.locator("[data-password-input-input]")

/** Presses a key as if Caps Lock were on or off, which Playwright can't switch itself */
async function pressKeyWithCapsLock(page: Page, capsLock: boolean) {
  await input(page).evaluate((el, capsLock) => {
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "a", modifierCapsLock: capsLock, bubbles: true }))
  }, capsLock)
}

test.describe("password-input / caps lock", () => {
  test.beforeEach(async ({ page }) => {
    I = new PasswordInputModel({ page })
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
