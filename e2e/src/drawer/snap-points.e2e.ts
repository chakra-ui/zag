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

test.describe("drawer / snap points", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/snap-points")
  })

  test("should snap to defined positions", async ({ page, ui }) => {
    await I.clickTrigger()
    await I.seeContent()
    await ui.waitForAnimations(content(page))

    const rem20Px = await page.evaluate(() => {
      const rootPx = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
      return 20 * rootPx
    })

    const initialHeight = await grabVisibleHeight(page)
    expect(Math.abs(initialHeight - rem20Px)).toBeLessThanOrEqual(4)

    await I.dragGrabber({ y: -250 })
    await ui.waitForAnimations(content(page))

    let currentHeight = await grabVisibleHeight(page)
    expect(currentHeight).toBeGreaterThan(initialHeight + 80)

    await I.dragGrabber({ y: 250 })
    await ui.waitForAnimations(content(page))

    currentHeight = await grabVisibleHeight(page)
    expect(Math.abs(currentHeight - rem20Px)).toBeLessThanOrEqual(4)
  })
})
