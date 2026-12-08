import { HoverCardModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const trigger = (page: Page, value: string) => page.locator(`[data-hover-card-trigger][data-value="${value}"]`)
const content = (page: Page, value: string) => page.locator(`[data-hover-card-content][data-value="${value}"]`)
const viewport = (page: Page) => page.locator("[data-hover-card-viewport]")
const arrow = (page: Page) => page.locator("[data-hover-card-arrow]")

let I: HoverCardModel

test.describe("hover-card / animated triggers", () => {
  test.beforeEach(async ({ page }) => {
    // Several triggers share one hover card, so the model is rooted at the page's main area
    I = new HoverCardModel({ locator: page.locator("main") })
    await page.goto("/hover-card/animated-triggers")
  })

  test("shows the content of the hovered trigger", async ({ page, ui }) => {
    await I.hoverTrigger({ value: "ada" })
    await I.seeContent({ value: "ada" })
    await I.dontSeeContent({ value: "grace" })
    await ui.dontSeeDataAttr(viewport(page), "activation-direction")
  })

  test("animates to the new trigger's content", async ({ page, ui }) => {
    await I.hoverTrigger({ value: "ada" })
    await I.seeContent({ value: "ada" })

    // Checked first: the switch only lasts as long as its animations
    await I.hoverTrigger({ value: "alan" })
    await I.seePositionerIsTransitioning()
    await ui.seeDataAttr(viewport(page), "activation-direction", "right")
    await I.dontSeeContentIsOpen({ value: "ada" })
    await I.seeContentIsOpen({ value: "alan" })

    await I.dontSeeContent({ value: "ada" })
    await I.dontSeePositionerIsTransitioning()
  })

  test("resizes the viewport to the new content, with the arrow on the new trigger", async ({ page }) => {
    await I.hoverTrigger({ value: "ada" })
    await I.seeContent({ value: "ada" })
    await I.hoverTrigger({ value: "grace" })
    await I.seeContent({ value: "grace" })
    await I.dontSeePositionerIsTransitioning()

    const viewportBox = await viewport(page).boundingBox()
    const contentBox = await content(page, "grace").boundingBox()
    expect(Math.abs(viewportBox!.width - contentBox!.width)).toBeLessThan(1)

    const arrowBox = await arrow(page).boundingBox()
    const triggerBox = await trigger(page, "grace").boundingBox()
    expect(Math.abs(arrowBox!.x + arrowBox!.width / 2 - (triggerBox!.x + triggerBox!.width / 2))).toBeLessThan(2)
  })

  test("hides the arrow and clears the direction when closed", async ({ page, ui }) => {
    await I.hoverTrigger({ value: "ada" })
    await I.seeContent({ value: "ada" })
    await I.hoverTrigger({ value: "alan" })
    await ui.seeDataAttr(viewport(page), "activation-direction", "right")

    await page.mouse.move(5, 600)
    await expect(viewport(page)).toBeHidden()
    await expect(arrow(page)).toBeHidden()

    await I.hoverTrigger({ value: "grace" })
    await I.seeContent({ value: "grace" })
    await ui.dontSeeDataAttr(viewport(page), "activation-direction")
  })
})
