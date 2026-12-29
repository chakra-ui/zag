import { StepsModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// SSR frameworks hydrate after `load`; clicks before that hit markup with no handlers
const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

let I: StepsModel

test.describe("steps / async items", () => {
  test.beforeEach(async ({ page }) => {
    I = new StepsModel({ page })
    await goto(page, "/steps/async-items")
  })

  test("initializes onto the first step once items arrive", async () => {
    await I.seeStepIsCurrent("Profile")
  })

  test("clearing items mid-flow leaves navigation inert", async ({ page, ui }) => {
    await I.seeStepIsCurrent("Profile")
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Team")

    await ui.clickButton("Clear items")
    await expect(page.getByText("the value is null")).toBeVisible()
  })

  test("clearing items leaves the completed position, and restoring resumes nearby", async ({ page, ui }) => {
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.seeCompletedContent()

    await ui.clickButton("Clear items")
    await I.dontSeeCompletedContent()
    await expect(page.getByText("the value is null")).toBeVisible()

    await ui.clickButton("Restore items")
    await I.seeStepIsCurrent("Done")
  })

  test("hiding every item clears the value, and restoring resumes", async ({ page, ui }) => {
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Team")

    await ui.clickButton("Hide all")
    await expect(page.getByText("the value is null")).toBeVisible()
    await I.seeNextTriggerIsDisabled()
    await I.dontSeeContent("Team")

    await ui.clickButton("Restore items")
    await I.seeStepIsCurrent("Team")
  })

  test("restoring items recovers a usable step", async ({ ui }) => {
    await I.seeStepIsCurrent("Profile")
    await ui.clickButton("Clear items")
    await ui.clickButton("Restore items")
    await I.seeStepIsCurrent("Profile")
  })
})
