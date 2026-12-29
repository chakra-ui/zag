import { StepsModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// SSR frameworks hydrate after `load`; clicks before that hit markup with no handlers
const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

let I: StepsModel

test.describe("steps / url sync", () => {
  test.beforeEach(async ({ page }) => {
    I = new StepsModel({ page })
    await goto(page, "/steps/url-sync")
  })

  test("syncs the step with the url", async ({ page }) => {
    await page.getByLabel("Email").fill("ada@example.com")
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Shipping")
    await expect(page).toHaveURL(/step=shipping/)
  })

  test("browser back returns to the previous step", async ({ page }) => {
    await page.getByLabel("Email").fill("ada@example.com")
    await I.clickNextTrigger()
    await expect(page).toHaveURL(/step=shipping/)
    await page.goBack()
    await I.seeStepIsCurrent("Contact")
  })

  test("digital-only carts skip shipping", async ({ page, ui }) => {
    await page.getByLabel("Email").fill("ada@example.com")
    await page.getByLabel("My cart only has digital items").check()
    await I.dontSeeTrigger("Shipping")
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Payment")
    await ui.clickButton("Place order")
    await I.seeCompletedContent()
    await expect(page).toHaveURL(/step=confirmation/)
  })
})
