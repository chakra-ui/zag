import { StepsModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { part } from "../../_utils"

// SSR frameworks hydrate after `load`; clicks before that hit markup with no handlers
const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

let I: StepsModel

test.describe("steps / conditional steps", () => {
  test.beforeEach(async ({ page }) => {
    I = new StepsModel({ page })
    await goto(page, "/steps/conditional-steps")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  const fillProfile = async (page: Page) => {
    await page.getByLabel("Your name").fill("Ada")
    await I.clickNextTrigger()
  }

  test("choosing solo removes the invite step and updates the count", async ({ page }) => {
    await fillProfile(page)
    await expect(page.getByText("Step 2 of 4")).toBeVisible()
    await page.getByLabel("Just me").check()
    await expect(page.getByText("Step 2 of 3")).toBeVisible()
    await I.dontSeeTrigger("Invite team")
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Connect calendar")
  })

  test("optional steps can be done later", async ({ page }) => {
    await fillProfile(page)
    await I.dontSeeSkipTrigger()
    await I.clickNextTrigger()
    await I.seeSkipTrigger()
    await I.clickSkipTrigger()
    await I.seeStepIsSkipped("Invite team")
    await I.clickSkipTrigger()
    await I.seeCompletedContent()
  })

  test("progress bar announces the current step", async ({ page }) => {
    const progress = page.locator(part("steps", "progress"))
    await expect(progress).toHaveAttribute("aria-label", "Progress")
    await expect(progress).toHaveAttribute("aria-valuetext", "Step 1 of 4: Profile")
    await fillProfile(page)
    await expect(progress).toHaveAttribute("aria-valuetext", "Step 2 of 4: Usage")
    await expect(page.locator(part("steps", "root"))).toHaveCSS("--steps-percent", "25%")
  })
})
