import { StepsModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// SSR frameworks hydrate after `load`; clicks before that hit markup with no handlers
const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

let I: StepsModel

test.describe("steps / async validation", () => {
  test.beforeEach(async ({ page }) => {
    I = new StepsModel({ page })
    await goto(page, "/steps/async-validation")
  })

  test("shows a busy button while the server checks", async ({ page, ui }) => {
    await page.getByLabel("Username").fill("admin")
    await ui.clickButton("Next")
    await expect(page.getByRole("button", { name: "Checking…" })).toHaveAttribute("aria-busy", "true")
  })

  test("a taken username keeps the user on the step", async ({ page, ui }) => {
    await page.getByLabel("Username").fill("admin")
    await ui.clickButton("Next")
    await expect(page.getByText("Username is taken")).toBeVisible()
    await I.seeStepIsCurrent("Account")
    await I.seeStepIsInvalid("Account")
  })

  test("editing clears the error, and a free username moves on", async ({ page, ui }) => {
    await page.getByLabel("Username").fill("admin")
    await ui.clickButton("Next")
    await expect(page.getByText("Username is taken")).toBeVisible()

    await page.getByLabel("Username").fill("ada")
    await expect(page.getByText("Username is taken")).toHaveCount(0)
    await ui.clickButton("Next")
    await I.seeStepIsCurrent("Profile")
    await I.seeStepIsComplete("Account")
  })

  test("a check that resolves after an edit is ignored", async ({ page, ui }) => {
    await page.getByLabel("Username").fill("admin")
    await ui.clickButton("Next")
    await page.getByLabel("Username").fill("ada")
    await page.waitForTimeout(1000)
    await expect(page.getByText("Username is taken")).toHaveCount(0)
    await I.seeStepIsCurrent("Account")
  })
})
