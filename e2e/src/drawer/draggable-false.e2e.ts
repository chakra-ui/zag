import { DrawerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { mouseSwipe } from "../../_utils"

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

test.describe("drawer / draggable false", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/draggable-false")
  })

  test("sheet content should not be draggable", async ({ page, ui }) => {
    await I.clickTrigger()
    await I.seeContent()
    await ui.waitForAnimations(content(page))

    const initialHeight = await grabVisibleHeight(page)

    await mouseSwipe(page, content(page), "down", 100, 500, false)
    expect(initialHeight - (await grabVisibleHeight(page))).toBe(0)

    // Release mouse before starting a new drag gesture
    await page.mouse.up()

    await mouseSwipe(page, page.locator("[data-drawer-grabber]"), "down", 100, 500, false)
    expect(initialHeight - (await grabVisibleHeight(page))).toBe(100)
  })
})
