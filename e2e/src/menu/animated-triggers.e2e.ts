import { MenuModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const content = (page: Page, value: string) => page.locator(`[data-menu-content][data-value="${value}"]`)
const viewport = (page: Page) => page.locator("[data-menu-viewport]")
const arrow = (page: Page) => page.locator("[data-menu-arrow]")
const trigger = (page: Page, value: string) => page.locator(`[data-menu-trigger][data-value="${value}"]`)

let I: MenuModel

test.describe("menu / animated triggers", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ locator: page.locator("main") })
    await page.goto("/menu/animated-triggers")
  })

  test("shows the content of the trigger that opened it", async () => {
    await I.clickTrigger({ value: "file" })
    await I.seeContent({ value: "file" })
    await I.dontSeeContent({ value: "edit" })
    await I.seeTriggerControlsContent({ value: "file" })
    await I.dontSeeActivationDirection({ value: "file" })
  })

  test("exposes where the new trigger sits relative to the previous one", async () => {
    await I.clickTrigger({ value: "file" })
    await I.seeContent({ value: "file" })

    await I.clickTrigger({ value: "view" })
    await I.seeActivationDirection("right", { value: "view" })

    await I.clickTrigger({ value: "edit" })
    await I.seeActivationDirection("left", { value: "edit" })
  })

  test("animates the previous content out before hiding it", async ({ page, ui }) => {
    await I.clickTrigger({ value: "file" })
    await I.seeContent({ value: "file" })

    // Checked first: the switch only lasts as long as its animations
    await I.clickTrigger({ value: "view" })
    await I.seePositionerIsTransitioning()
    await ui.seeDataAttr(content(page, "file"), "state", "closed")
    await ui.seeDataAttr(content(page, "view"), "state", "open")

    await I.dontSeeContent({ value: "file" })
    await I.dontSeePositionerIsTransitioning()
  })

  test("keeps keyboard navigation and typeahead in the new content", async () => {
    await I.clickTrigger({ value: "file" })
    // Focus moves into the content a frame after opening
    await I.seeContentIsFocused({ value: "file" })
    await I.pressKey("ArrowDown", 2)
    await I.seeItemIsHighlighted("Open…", { value: "file" })

    await I.clickTrigger({ value: "view" })
    await I.dontSeeHighlightedItem({ value: "view" })
    await I.seeContentIsFocused({ value: "view" })

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zoom in", { value: "view" })
    await I.pressKey("ArrowDown", 5)
    await I.seeItemIsHighlighted("Toggle full screen mode", { value: "view" })

    await I.pressKey("Z")
    await I.seeItemIsHighlighted("Zoom in", { value: "view" })
  })

  test("resizes the viewport to the new content, with the arrow on the new trigger", async ({ page }) => {
    await I.clickTrigger({ value: "file" })
    await I.seeContent({ value: "file" })
    await I.clickTrigger({ value: "view" })
    await I.dontSeePositionerIsTransitioning()

    const viewportBox = await viewport(page).boundingBox()
    const contentBox = await content(page, "view").boundingBox()
    expect(Math.abs(viewportBox!.width - contentBox!.width)).toBeLessThan(1)
    expect(Math.abs(viewportBox!.height - contentBox!.height)).toBeLessThan(1)

    const arrowBox = await arrow(page).boundingBox()
    const triggerBox = await trigger(page, "view").boundingBox()
    const arrowCenter = arrowBox!.x + arrowBox!.width / 2
    const triggerCenter = triggerBox!.x + triggerBox!.width / 2
    expect(Math.abs(arrowCenter - triggerCenter)).toBeLessThan(2)
  })

  test("hides the arrow and clears the direction when closed", async ({ page }) => {
    await I.clickTrigger({ value: "file" })
    await I.clickTrigger({ value: "view" })
    await I.seeActivationDirection("right", { value: "view" })

    await I.pressKey("Escape")
    await expect(viewport(page)).toBeHidden()
    await expect(arrow(page)).toBeHidden()

    await I.clickTrigger({ value: "edit" })
    await I.seeContent({ value: "edit" })
    await I.dontSeeActivationDirection({ value: "edit" })
  })
})
