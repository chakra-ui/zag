import { PopoverModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const trigger = (page: Page, value: string) => page.locator(`[data-popover-trigger][data-value="${value}"]`)
const content = (page: Page, value: string) => page.locator(`[data-popover-content][data-value="${value}"]`)
const viewport = (page: Page) => page.locator("[data-popover-viewport]")
const positioner = (page: Page) => page.locator("[data-popover-positioner]")
const arrow = (page: Page) => page.locator("[data-popover-arrow]")

let I: PopoverModel

test.describe("popover / animated triggers", () => {
  test.beforeEach(async ({ page, ui }) => {
    // Several triggers share one popover, so the model is rooted at the page's main area
    I = new PopoverModel({ locator: page.locator("main") })
    await page.goto("/popover/animated-triggers")
  })

  test("shows the content of the trigger that opened it", async ({ page }) => {
    await I.clickTrigger({ value: "notifications" })
    await expect(content(page, "notifications")).toBeVisible()
    await expect(content(page, "profile")).toBeHidden()
    await expect(trigger(page, "notifications")).toHaveAttribute(
      "aria-controls",
      (await content(page, "notifications").getAttribute("id")) ?? "",
    )
  })

  test("has no activation direction when opened", async ({ page, ui }) => {
    await I.clickTrigger({ value: "notifications" })
    await expect(viewport(page)).toBeVisible()
    await ui.dontSeeDataAttr(viewport(page), "activation-direction")
  })

  test("exposes where the new trigger sits relative to the previous one", async ({ page, ui }) => {
    await I.clickTrigger({ value: "notifications" })
    await I.clickTrigger({ value: "profile" })
    await ui.seeDataAttr(viewport(page), "activation-direction", "right")

    await I.clickTrigger({ value: "activity" })
    await ui.seeDataAttr(viewport(page), "activation-direction", "left")
  })

  test("animates the previous content out before hiding it", async ({ page, ui }) => {
    await I.clickTrigger({ value: "notifications" })

    // Checked first: the switch only lasts as long as its animations
    await I.clickTrigger({ value: "profile" })
    await I.seePositionerIsTransitioning()
    await ui.seeDataAttr(content(page, "notifications"), "state", "closed")
    await ui.seeDataAttr(content(page, "profile"), "state", "open")

    await expect(content(page, "notifications")).toBeHidden()
    await I.dontSeePositionerIsTransitioning()
  })

  test("resizes the viewport to the new content, under the new trigger", async ({ page }) => {
    await I.clickTrigger({ value: "notifications" })
    await I.clickTrigger({ value: "profile" })
    await I.dontSeePositionerIsTransitioning()

    const viewportBox = await viewport(page).boundingBox()
    const contentBox = await content(page, "profile").boundingBox()
    const triggerBox = await trigger(page, "profile").boundingBox()
    expect(Math.abs(viewportBox!.width - contentBox!.width)).toBeLessThan(1)
    expect(Math.abs(viewportBox!.height - contentBox!.height)).toBeLessThan(1)
    expect(viewportBox!.x).toBeLessThanOrEqual(triggerBox!.x + triggerBox!.width)
    expect(viewportBox!.x + viewportBox!.width).toBeGreaterThanOrEqual(triggerBox!.x)
  })

  test("points the arrow at the new trigger", async ({ page }) => {
    await I.clickTrigger({ value: "notifications" })
    await I.clickTrigger({ value: "profile" })
    await I.dontSeePositionerIsTransitioning()

    const arrowBox = await arrow(page).boundingBox()
    const triggerBox = await trigger(page, "profile").boundingBox()
    const arrowCenter = arrowBox!.x + arrowBox!.width / 2
    const triggerCenter = triggerBox!.x + triggerBox!.width / 2
    expect(Math.abs(arrowCenter - triggerCenter)).toBeLessThan(2)
  })

  test("tabs through the triggers when the content has nothing focusable", async () => {
    await I.focusTrigger({ value: "notifications" })
    await I.pressKey("Enter")
    await I.seeContentIsFocused({ value: "notifications" })

    await I.pressKey("Tab")
    await I.seeTriggerIsFocused({ value: "activity" })

    await I.pressKey("Tab")
    await I.seeTriggerIsFocused({ value: "profile" })

    await I.pressKey("Shift+Tab")
    await I.seeTriggerIsFocused({ value: "activity" })
  })

  test("clears the direction when closed", async ({ page, ui }) => {
    await I.clickTrigger({ value: "notifications" })
    await I.clickTrigger({ value: "profile" })
    await I.pressKey("Escape")
    await expect(viewport(page)).toBeHidden()
    await expect(arrow(page)).toBeHidden()

    await I.clickTrigger({ value: "activity" })
    await ui.dontSeeDataAttr(viewport(page), "activation-direction")
    await I.dontSeePositionerIsTransitioning()
  })

  test("says why an animation should be skipped", async ({ page, ui }) => {
    await I.focusTrigger({ value: "notifications" })
    await I.pressKey("Enter")
    await ui.seeDataAttr(viewport(page), "instant", "click")

    await I.pressKey("Escape")
    await ui.seeDataAttr(positioner(page), "instant", "dismiss")

    await I.clickTrigger({ value: "notifications" })
    await ui.dontSeeDataAttr(viewport(page), "instant")

    await I.clickTrigger({ value: "profile" })
    await I.dontSeePositionerIsTransitioning()
    await ui.seeDataAttr(positioner(page), "instant", "trigger-change")
  })
})
