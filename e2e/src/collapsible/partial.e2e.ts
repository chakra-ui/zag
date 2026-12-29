import { CollapsibleModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: CollapsibleModel

const content = (page: Page) => page.locator("[data-collapsible-content]")
const link = (page: Page) => page.getByRole("link", { name: "Some Link" })

test.describe("collapsible / partial", () => {
  test.beforeEach(async ({ page }) => {
    I = new CollapsibleModel({ page })
    await page.goto("/collapsible/partial")
  })

  test("[collapsedHeight] keeps part of the content visible while closed", async ({ page }) => {
    await I.dontSeeTriggerIsExpanded()
    await expect(content(page)).toBeVisible()
    await expect(content(page)).toHaveCSS("height", "100px")
  })

  test("[collapsedHeight] shows everything while open, then shrinks back", async ({ page }) => {
    await I.clickTrigger()
    await I.seeTriggerIsExpanded()
    await expect(link(page)).toBeInViewport()
    await expect(content(page)).not.toHaveCSS("height", "100px")

    await I.clickTrigger()
    await I.dontSeeTriggerIsExpanded()
    await expect(content(page)).toHaveCSS("height", "100px")
  })

  test("[collapsedHeight] Tab skips links while closed, and reaches them while open", async ({ page }) => {
    await I.focusTrigger()
    await I.pressKey("Tab")
    await expect(page.getByRole("button", { name: "Open", exact: true })).toBeFocused()

    await I.clickTrigger()
    await I.seeTriggerIsExpanded()

    await I.focusTrigger()
    await I.pressKey("Tab")
    await expect(link(page)).toBeFocused()
  })
})
