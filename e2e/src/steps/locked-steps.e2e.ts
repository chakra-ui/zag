import { StepsModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import type { Ui } from "../../_ui"

// SSR frameworks hydrate after `load`; clicks before that hit markup with no handlers
const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

let I: StepsModel

test.describe("steps / locked steps", () => {
  test.beforeEach(async ({ page }) => {
    I = new StepsModel({ page })
    await goto(page, "/steps/locked-steps")
  })

  const verify = async (page: Page, ui: Ui) => {
    await page.getByLabel("Password", { exact: true }).fill("secret")
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await page.getByLabel("6-digit code").fill("123456")
    await ui.clickButton("Verify")
    await I.seeCompletedContent()
  }

  test("earlier steps can be revisited before verifying", async ({ page }) => {
    await page.getByLabel("Password", { exact: true }).fill("secret")
    await I.clickNextTrigger()
    await I.clickPreviousTrigger()
    await I.seeStepIsCurrent("Confirm password")
  })

  test("verifying locks every earlier step", async ({ page, ui }) => {
    await verify(page, ui)
    await I.seePreviousTriggerIsDisabled()
    await I.seeTriggerIsDisabled("Confirm password")
    await I.seeTriggerIsDisabled("Enter code")
  })

  test("cancel starts over", async ({ page, ui }) => {
    await page.getByLabel("Password", { exact: true }).fill("secret")
    await I.clickNextTrigger()
    await ui.clickButton("Cancel")
    await I.seeStepIsCurrent("Confirm password")
    await expect(page.getByLabel("Password", { exact: true })).toHaveValue("")
  })
})
