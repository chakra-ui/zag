import { StepsModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// SSR frameworks hydrate after `load`; clicks before that hit markup with no handlers
const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

let I: StepsModel

test.describe("steps / persisted progress", () => {
  test.beforeEach(async ({ page }) => {
    I = new StepsModel({ page })
    await goto(page, "/steps/persisted-progress")
  })

  test("resumes where the user left off", async ({ page }) => {
    await I.seeStepIsCurrent("Connect domain")
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Payouts")
    await page.reload()
    await I.seeStepIsCurrent("Payouts")
    await I.seeStepIsComplete("Branding")
  })

  test("a finished setup stays finished after reload", async ({ page }) => {
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.seeCompletedContent()
    await page.reload()
    await I.seeCompletedContent()
    await I.clickPreviousTrigger()
    await I.seeStepIsCurrent("Review")
  })

  test("reset clears the saved progress", async ({ page, ui }) => {
    await I.clickNextTrigger()
    await ui.clickButton("Reset progress")
    await page.reload()
    await I.seeStepIsCurrent("Connect domain")
    await I.dontSeeStepIsComplete("Connect domain")
    await expect(page.getByText("0 of 4 done")).toBeVisible()
  })

  test("counts completed steps", async ({ page }) => {
    await expect(page.getByText("0 of 4 done")).toBeVisible()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await expect(page.getByText("2 of 4 done")).toBeVisible()
  })

  test("saved steps keep later steps reachable after reload", async ({ page }) => {
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await page.reload()
    await I.clickTrigger("Connect domain")
    await I.seeStepIsCurrent("Connect domain")
    await I.clickTrigger("Payouts")
    await I.seeStepIsCurrent("Payouts")
    await I.seeTriggerIsDisabled("Review")
  })
})
