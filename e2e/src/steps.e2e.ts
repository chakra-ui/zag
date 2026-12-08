import { StepsModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import type { Ui } from "../_ui"
import { part } from "../_utils"

const stepItem = (page: Page, value: string) => page.locator(`${part("steps", "item")}[data-value="${value}"]`)
const stepContent = (page: Page, value: string) => page.locator(`${part("steps", "content")}[data-value="${value}"]`)
const completedContent = (page: Page) => page.locator(`${part("steps", "content")}[data-type="complete"]`)

// SSR frameworks hydrate after `load`; clicks before that hit markup with no handlers
const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

let I: StepsModel

test.describe("steps / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new StepsModel({ page })
    await goto(page, "/steps/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("starts on the first step", async () => {
    await I.seeStepIsCurrent("First")
    await I.seeStepIsIncomplete("Second")
    await I.dontSeeCompletedContent()
  })

  test("aria-current marks the current step's trigger", async ({ page }) => {
    await I.seeStepIsCurrent("First")
    await expect(stepItem(page, "first")).not.toHaveAttribute("aria-current")
    await I.dontSeeStepIsCurrent("Second")
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Second")
    await expect(stepItem(page, "second")).not.toHaveAttribute("aria-current")
    await I.dontSeeStepIsCurrent("First")
  })

  test("next marks the departing step completed", async () => {
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Second")
    await I.seeStepIsComplete("First")
  })

  test("prev goes back without un-completing", async () => {
    await I.clickNextTrigger()
    await I.clickPreviousTrigger()
    await I.seeStepIsCurrent("First")
    await I.seeStepIsComplete("First")
  })

  test("prev is disabled on the first step", async () => {
    await I.seePreviousTriggerIsDisabled()
  })

  test("walking to the end shows the completed content", async () => {
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.seeCompletedContent()
  })

  test("finishing moves focus to the completed content", async ({ page }) => {
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.seeCompletedContentIsFocused()
    await expect(completedContent(page)).not.toHaveAttribute("role", "tabpanel")
    await expect(completedContent(page)).not.toHaveAttribute("aria-labelledby")
    await I.checkAccessibility()
  })

  test("a trigger click jumps without completing or skipping", async () => {
    await I.clickTrigger("Third")
    await I.seeStepIsCurrent("Third")
    await I.seeStepIsIncomplete("First")
    await I.dontSeeStepIsSkipped("First")
  })

  test("skip is offered only on an optional step", async () => {
    await I.dontSeeSkipTrigger()
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Second")
    await I.seeSkipTrigger()
  })

  test("skipping advances without completing the step", async () => {
    await I.clickNextTrigger()
    await I.clickSkipTrigger()
    await I.seeStepIsCurrent("Third")
    await I.seeStepIsSkipped("Second")
  })

  test("a skipped step completes when finished later", async () => {
    await I.clickNextTrigger()
    await I.clickSkipTrigger()
    await I.clickTrigger("Second")
    await I.clickNextTrigger()
    await I.seeStepIsComplete("Second")
    await I.dontSeeStepIsSkipped("Second")
  })

  test("content carries the step state", async ({ page }) => {
    await I.clickNextTrigger()
    await expect(stepContent(page, "first")).toHaveAttribute("data-complete", "")
    await expect(stepContent(page, "second")).toHaveAttribute("data-current", "")
  })

  test("content follows the current step", async () => {
    await I.seeContent("First")
    await I.dontSeeContent("Second")
    await I.clickNextTrigger()
    await I.dontSeeContent("First")
    await I.seeContent("Second")
  })

  test("keyboard: arrows move focus without changing the step", async () => {
    await I.focusTrigger("First")
    await I.pressKey("ArrowRight")
    await I.seeTriggerIsFocused("Second")
    await I.seeStepIsCurrent("First")

    await I.pressKey("ArrowLeft")
    await I.seeTriggerIsFocused("First")
  })

  test("keyboard: enter activates the focused step", async () => {
    await I.focusTrigger("First")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")
    await I.seeStepIsCurrent("Second")
  })

  test("keyboard: home and end jump to the ends", async () => {
    await I.focusTrigger("First")
    await I.pressKey("End")
    await I.seeTriggerIsFocused("Third")

    await I.pressKey("Home")
    await I.seeTriggerIsFocused("First")
  })

  test("keyboard: arrows stop at the boundaries", async () => {
    await I.focusTrigger("First")
    await I.pressKey("ArrowLeft")
    await I.seeTriggerIsFocused("First")

    await I.pressKey("End")
    await I.pressKey("ArrowRight")
    await I.seeTriggerIsFocused("Third")
  })

  test("keyboard: arrows follow reading direction in rtl", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await I.focusTrigger("First")
    await I.pressKey("ArrowLeft")
    await I.seeTriggerIsFocused("Second")
    await I.seeStepIsCurrent("First")

    await I.pressKey("ArrowRight")
    await I.seeTriggerIsFocused("First")
  })

  test("back from the completed view returns to the last step", async () => {
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.seeCompletedContent()
    await I.clickPreviousTrigger()
    await I.dontSeeCompletedContent()
    await I.seeStepIsCurrent("Third")
  })

  test("linear mode blocks jumping ahead", async ({ controls }) => {
    await controls.bool("linear", true)
    await I.seeTriggerIsDisabled("Third")
    await I.seeStepIsCurrent("First")
  })

  test("linear mode allows returning to a completed step", async ({ controls }) => {
    await controls.bool("linear", true)
    await I.clickNextTrigger()
    await I.seeStepIsCurrent("Second")
    await I.dontSeeTriggerIsDisabled("First")
    await I.clickTrigger("First")
    await I.seeStepIsCurrent("First")
  })
})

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
