import { expect, test, type Page } from "../../_test"
import { allowNegatives, input } from "./_utils"

function seeRoleDescription(page: Page, value: string | null) {
  if (value === null) return expect(input(page)).not.toHaveAttribute("aria-roledescription")
  return expect(input(page)).toHaveAttribute("aria-roledescription", value)
}

function seeInputMode(page: Page, mode: string) {
  return expect(input(page)).toHaveAttribute("inputmode", mode)
}

test.describe("number input on iPhone", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "platform", { get: () => "iPhone" })
      Object.defineProperty(navigator, "userAgentData", { get: () => undefined })
    })
    await page.goto("/number-input/basic")
  })

  test("should skip the role description so VoiceOver announces the required state", async ({ page }) => {
    await seeRoleDescription(page, null)
  })

  test("should show the decimal keyboard when the value can't be negative", async ({ page }) => {
    await seeInputMode(page, "decimal")
  })

  test("should show a keyboard with a minus key when negatives are allowed", async ({ page, controls }) => {
    await allowNegatives(page, controls)
    await seeInputMode(page, "text")
  })
})
