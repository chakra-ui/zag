import { PasswordInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

test.describe("password-input / confirm password", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/password-input/confirm-password")
  })

  test("restores the new-password hint and keeps the custom toggle name", async ({ page }) => {
    const confirmation = new PasswordInputModel({ page, label: "Confirm password", exact: true })
    await confirmation.seeVisibilityTriggerLabel("Show confirmation")
    await confirmation.seeInputAutocomplete("new-password")
    await confirmation.clickVisibilityTrigger()
    await confirmation.seeVisibilityTriggerLabel("Show confirmation")
    await confirmation.seeVisibilityTriggerIsPressed()
    await confirmation.seeInputAutocomplete("off")
    await confirmation.clickVisibilityTrigger()
    await confirmation.seeVisibilityTriggerLabel("Show confirmation")
    await confirmation.dontSeeVisibilityTriggerIsPressed()
    await confirmation.seeInputAutocomplete("new-password")
  })
})
