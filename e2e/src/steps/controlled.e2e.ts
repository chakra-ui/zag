import { StepsModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// SSR frameworks hydrate after `load`; clicks before that hit markup with no handlers
const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

let I: StepsModel

test.describe("steps / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new StepsModel({ page })
    await goto(page, "/steps/controlled")
  })

  test("follows the external value", async ({ ui }) => {
    await I.seeStepIsCurrent("Shipping")
    await ui.clickButton("Go to Review")
    await I.seeStepIsCurrent("Review")
  })

  test("next writes back to the external value", async ({ page }) => {
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Payment")
    await expect(page.getByText("External state:")).toContainText("payment")
  })

  test("completing writes the completed position back", async ({ page }) => {
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.seeCompletedContent()
    await expect(page.getByText("External state:")).toContainText("complete")
    await expect(page.getByText("External state:")).toContainText("onComplete: shipping,payment,review")
  })

  test("the external value can show the completed position", async ({ ui }) => {
    await ui.clickButton("Show completed")
    await I.seeCompletedContent()
    await I.clickPreviousTrigger()
    await I.seeStepIsCurrent("Review")
  })
})
