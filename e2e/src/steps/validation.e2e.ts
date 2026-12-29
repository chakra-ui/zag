import { StepsModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// SSR frameworks hydrate after `load`; clicks before that hit markup with no handlers
const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

let I: StepsModel

test.describe("steps / validation", () => {
  test.beforeEach(async ({ page }) => {
    I = new StepsModel({ page })
    await goto(page, "/steps/validation")
  })

  test("blocks next and shows the error while the step is invalid", async ({ page }) => {
    await expect(page.getByText("Name must be at least 3 characters")).toHaveCount(0)
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Details")
    await expect(page.getByText("Name must be at least 3 characters")).toBeVisible()
  })

  test("linear mode keeps later steps out of reach", async () => {
    await I.seeTriggerIsDisabled("Review")
  })

  test("walks through and submits", async ({ page, ui }) => {
    await page.getByLabel("Project name").fill("Atlas")
    await I.clickNextTrigger()
    await I.seeStepIsComplete("Details")
    await page.getByRole("combobox", { name: "Region" }).selectOption("eu-west")
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Review")
    await ui.clickButton("Create project")
    await I.seeCompletedContent()
    await I.seeInCompletedContent("Atlas")
  })

  test("earlier steps stay reachable from the headers", async ({ page }) => {
    await page.getByLabel("Project name").fill("Atlas")
    await I.clickNextTrigger()
    await I.clickTrigger("Details")
    await I.seeStepIsCurrent("Details")
  })
})
