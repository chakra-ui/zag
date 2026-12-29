import { StepsModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { part } from "../../_utils"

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
