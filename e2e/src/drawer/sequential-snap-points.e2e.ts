import { DrawerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const content = (page: Page) => page.locator("[data-drawer-content]")

/** How much of the content shows: its height less the swipe translation */
async function grabVisibleHeight(page: Page) {
  if (!(await content(page).isVisible())) return 0
  return content(page).evaluate((el) => {
    const translate = parseFloat(getComputedStyle(el).getPropertyValue("--drawer-translate"))
    return el.clientHeight - (isNaN(translate) ? 0 : translate)
  })
}

let I: DrawerModel

test.describe("drawer / sequential snap points", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/snap-points")
    await controls.bool("snapToSequentialPoints", true)
  })

  test("should advance one step on swipe up", async ({ page, ui }) => {
    await I.clickTrigger()
    await I.seeContent()
    await ui.waitForAnimations(content(page))

    const initialHeight = await grabVisibleHeight(page)

    // Swipe up to expand to next snap point
    await I.dragGrabber({ y: -100 })
    await ui.waitForAnimations(content(page))

    expect(await grabVisibleHeight(page)).toBeGreaterThan(initialHeight + 50)
  })

  test("should not dismiss on fast swipe down from full height, should snap instead", async ({ page, ui }) => {
    await I.clickTrigger()
    await I.seeContent()
    await ui.waitForAnimations(content(page))

    // Sequential mode: 20rem → 1 (full) in one step
    await I.dragGrabber({ y: -200 })
    await ui.waitForAnimations(content(page))
    await I.seeContent()
    await ui.waitForAnimations(content(page))

    // Swipe down — should snap to lower point, NOT dismiss
    await I.dragGrabber({ y: 150 })
    await ui.waitForAnimations(content(page))

    // Drawer should still be visible (snapped, not dismissed)
    await I.seeContent()
  })
})
