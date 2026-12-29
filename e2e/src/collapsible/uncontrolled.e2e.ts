import { CollapsibleModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: CollapsibleModel

test.describe("collapsible / uncontrolled", () => {
  test.beforeEach(async ({ page }) => {
    I = new CollapsibleModel({ page })
    await page.goto("/collapsible/uncontrolled")
  })

  test("[defaultOpen] starts open without animating", async ({ page }) => {
    await I.seeContent()
    await I.seeTriggerIsExpanded()

    // `data-state` is what plays the open animation
    await expect(page.locator("[data-collapsible-content]")).not.toHaveAttribute("data-state")
  })

  test("[defaultOpen] closes and opens again", async () => {
    await I.clickTrigger()
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeContent()
  })
})
