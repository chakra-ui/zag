import { CollapsibleModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: CollapsibleModel

const closing = "[data-collapsible-content][data-state=closed]"

test.describe("collapsible / exit animation", () => {
  test.beforeEach(async ({ page }) => {
    I = new CollapsibleModel({ page })
    await page.goto("/collapsible/basic")
    await I.clickTrigger()
    await I.seeContent()
  })

  test("the content stays visible until the animation ends", async ({ page, ui }) => {
    await page.addStyleTag({ content: `${closing} { animation-duration: 60s !important; }` })

    await I.clickTrigger()
    await I.dontSeeTriggerIsExpanded()
    await ui.wait(400)
    await ui.see("Some Link")

    await page.locator(closing).evaluate((el) => el.getAnimations().forEach((animation) => animation.finish()))
    await I.dontSeeContent()
  })

  test("an infinite animation doesn't keep it from closing", async ({ page }) => {
    await page.addStyleTag({ content: `${closing} { animation-iteration-count: infinite !important; }` })

    await I.clickTrigger()

    // Each loop shrinks it to nothing, so only `hidden` tells that it closed
    await expect(page.locator("[data-collapsible-content]")).toHaveAttribute("hidden")
  })

  test("removing the animation partway through finishes closing", async ({ page }) => {
    await page.addStyleTag({ content: `${closing} { animation-duration: 60s !important; }` })

    await I.clickTrigger()
    await I.dontSeeTriggerIsExpanded()

    await page.addStyleTag({ content: `${closing} { animation-name: none !important; }` })
    await I.dontSeeContent()
  })

  test("closes even if the end of the animation is never reported", async ({ page }) => {
    await page.evaluate(() => {
      window.addEventListener("animationend", (event) => event.stopImmediatePropagation(), { capture: true })
    })

    await I.clickTrigger()
    await expect(page.locator("[data-collapsible-content]")).toHaveAttribute("hidden")
  })
})
