import { PasswordInputModel } from "@zag-js/testing/playwright"
import type { Page } from "@playwright/test"
import { test, expect } from "../../_test"

let I: PasswordInputModel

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

test.describe("password-input / visible by default", () => {
  test.beforeEach(async ({ page }) => {
    I = new PasswordInputModel({ page })
    await page.goto("/password-input/basic")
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
})
