import { CollapsibleModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: CollapsibleModel

test.describe("collapsible / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new CollapsibleModel({ page })
    await page.goto("/collapsible/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.dontSeeContent()
    await I.checkAccessibility()

    await I.clickTrigger()
    await I.seeContent()
    await I.checkAccessibility()
  })

  test("a click opens it, and another closes it", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeTriggerIsExpanded()

    await I.clickTrigger()
    await I.dontSeeContent()
    await I.dontSeeTriggerIsExpanded()
  })

  test("Enter toggles it and keeps focus on the trigger", async () => {
    await I.focusTrigger()

    await I.pressKey("Enter")
    await I.seeContent()
    await I.seeTriggerIsFocused()

    await I.pressKey("Enter")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("Space toggles it and keeps focus on the trigger", async () => {
    await I.focusTrigger()

    await I.pressKey("Space")
    await I.seeContent()
    await I.seeTriggerIsFocused()

    await I.pressKey("Space")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("Tab moves from the trigger into the open content", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()

    await I.focusTrigger()
    await I.pressKey("Tab")
    await expect(page.getByRole("link", { name: "Some Link" })).toBeFocused()
  })

  test("Tab skips the closed content", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()

    await I.clickTrigger()
    await I.dontSeeContent()

    await I.focusTrigger()
    await I.pressKey("Tab")
    await expect(page.getByRole("button", { name: "Open", exact: true })).toBeFocused()
  })

  test("opens and closes through the api", async ({ ui }) => {
    await ui.clickButton("Open")
    await I.seeContent()

    await ui.clickButton("Close")
    await I.dontSeeContent()
  })

  test("reopening while it closes keeps it open", async ({ ui }) => {
    await I.clickTrigger()
    await I.seeContent()

    await I.clickTrigger()
    await I.clickTrigger()
    await ui.waitForAnimations()
    await I.seeContent()
  })

  test("[disabled] can't be toggled or reached by Tab", async ({ page, controls }) => {
    await controls.bool("disabled", true)
    await I.seeTriggerIsDisabled()

    await I.clickTrigger({ force: true })
    await I.dontSeeContent()

    await page.getByRole("button", { name: "Open", exact: true }).focus()
    await I.pressKey("Shift+Tab")
    await I.dontSeeTriggerIsFocused()
  })
})
