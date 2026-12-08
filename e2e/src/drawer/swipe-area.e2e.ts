import { DrawerModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"
import { touchSwipe } from "../../_utils"

const content = (page: Page) => page.locator("[data-drawer-content]")
const swipeArea = (page: Page) => page.locator("[data-drawer-swipe-area]")

/** Swipes up from the swipe area with touch, which opens the drawer */
const swipeUpFromArea = (page: Page, distance: number) => touchSwipe(page, swipeArea(page), "up", distance, 500)

/** How much of the content shows: its height less the swipe translation */
async function grabVisibleHeight(page: Page) {
  if (!(await content(page).isVisible())) return 0
  return content(page).evaluate((el) => {
    const translate = parseFloat(getComputedStyle(el).getPropertyValue("--drawer-translate"))
    return el.clientHeight - (isNaN(translate) ? 0 : translate)
  })
}

let I: DrawerModel

test.describe("drawer / swipe area", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/swipe-area")
  })

  test("should open when swiped up from swipe area", async ({ page }) => {
    await swipeUpFromArea(page, 300)
    await I.seeContent()
    await I.seeBackdrop()
  })

  test("should not open on pointer down without swipe", async ({ page, ui }) => {
    const box = await swipeArea(page).boundingBox()
    if (!box) throw new Error("Swipe area not found")

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await ui.wait(200)
    await page.mouse.up()

    await I.dontSeeContent()
  })

  test("should not open on small swipe", async ({ page }) => {
    await swipeUpFromArea(page, 3)
    await I.dontSeeContent()
  })

  test("should close when clicked outside after swipe open", async ({ page, ui }) => {
    await swipeUpFromArea(page, 300)
    await I.seeContent()
    await ui.waitForAnimations(content(page))

    await I.clickOutside()

    await I.dontSeeContent()
    await I.dontSeeBackdrop()
  })

  test("should close on escape after swipe open", async ({ page, ui }) => {
    await swipeUpFromArea(page, 300)
    await I.seeContent()
    await ui.waitForAnimations(content(page))

    await I.pressKey("Escape")

    await I.dontSeeContent()
  })

  test("should close when swiped down after swipe open", async ({ page, ui }) => {
    await swipeUpFromArea(page, 300)
    await I.seeContent()
    await ui.waitForAnimations(content(page))

    // Past the close threshold, so the result doesn't depend on release velocity
    const height = await grabVisibleHeight(page)
    await I.dragGrabber({ y: Math.floor(height * 0.6) })

    await I.dontSeeContent()
    await I.dontSeeBackdrop()
  })

  test("should close via close button after swipe open", async ({ page, ui }) => {
    await swipeUpFromArea(page, 300)
    await I.seeContent()
    await ui.waitForAnimations(content(page))

    await I.clickCloseTrigger()

    await I.dontSeeContent()
    await I.dontSeeBackdrop()
  })
})
