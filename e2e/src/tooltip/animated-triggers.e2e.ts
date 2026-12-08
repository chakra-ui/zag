import { TooltipModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const content = (page: Page, value: string) => page.locator(`[data-tooltip-content][data-value="${value}"]`)
const viewport = (page: Page) => page.locator("[data-tooltip-viewport]")
const arrow = (page: Page) => page.locator("[data-tooltip-arrow]")
const trigger = (page: Page, value: string) => page.locator(`[data-tooltip-trigger][data-value="${value}"]`)

let I: TooltipModel

test.describe("tooltip / animated triggers", () => {
  test.beforeEach(async ({ page }) => {
    I = new TooltipModel({ locator: page.locator("main") })
    await page.goto("/tooltip/animated-triggers")
  })

  test("shows the content of the hovered trigger", async () => {
    await I.hoverTrigger({ value: "bold" })
    await I.seeContent({ value: "bold" })
    await I.dontSeeContent({ value: "underline" })
    await I.seeTriggerIsDescribed({ value: "bold" })
    await I.dontSeeActivationDirection()
  })

  test("exposes where the new trigger sits relative to the previous one", async () => {
    await I.hoverTrigger({ value: "bold" })
    await I.seeContent({ value: "bold" })

    await I.hoverTrigger({ value: "underline" })
    await I.seeActivationDirection("right")

    await I.hoverTrigger({ value: "italic" })
    await I.seeActivationDirection("left")
  })

  test("animates the previous content out before hiding it", async ({ page, ui }) => {
    await I.hoverTrigger({ value: "bold" })
    await I.seeContent({ value: "bold" })

    // Checked first: the switch only lasts as long as its animations
    await I.hoverTrigger({ value: "underline" })
    await I.seePositionerIsTransitioning()
    await ui.seeDataAttr(content(page, "bold"), "state", "closed")
    await ui.seeDataAttr(content(page, "underline"), "state", "open")

    await I.dontSeeContent({ value: "bold" })
    await I.dontSeePositionerIsTransitioning()
  })

  test("resizes the viewport to the new content, with the arrow on the new trigger", async ({ page }) => {
    await I.hoverTrigger({ value: "bold" })
    await I.seeContent({ value: "bold" })
    await I.hoverTrigger({ value: "underline" })
    await I.dontSeePositionerIsTransitioning()

    const viewportBox = await viewport(page).boundingBox()
    const contentBox = await content(page, "underline").boundingBox()
    expect(Math.abs(viewportBox!.width - contentBox!.width)).toBeLessThan(1)

    const arrowBox = await arrow(page).boundingBox()
    const triggerBox = await trigger(page, "underline").boundingBox()
    const arrowCenter = arrowBox!.x + arrowBox!.width / 2
    const triggerCenter = triggerBox!.x + triggerBox!.width / 2
    expect(Math.abs(arrowCenter - triggerCenter)).toBeLessThan(2)
  })

  test("clears the direction when closed", async ({ page }) => {
    await I.hoverTrigger({ value: "bold" })
    await I.seeContent({ value: "bold" })
    await I.hoverTrigger({ value: "underline" })
    await I.seeActivationDirection("right")

    await page.mouse.move(0, 400)
    await expect(viewport(page)).toBeHidden()
    await expect(arrow(page)).toBeHidden()

    await I.hoverTrigger({ value: "italic" })
    await I.seeContent({ value: "italic" })
    await I.dontSeeActivationDirection()
  })
})
