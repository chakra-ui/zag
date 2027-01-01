import { DrawerModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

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

test.describe("drawer / swipe area", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/swipe-area")
  })

  test("should open when swiped up by touch from swipe area", async () => {
    await I.touchSwipeSwipeArea({ y: -450 })
    await I.seeContent()
    await I.seeBackdrop()
  })

  test("should not open on pointer down without swipe", async () => {
    await I.clickSwipeArea({ delay: 200 })
    await I.dontSeeContent()
  })

  test("should not open on small swipe", async () => {
    await I.dragSwipeArea({ y: -3 })
    await I.dontSeeContent()
  })

  test("should close when clicked outside after swipe open", async () => {
    await I.dragSwipeArea({ y: -450 })
    await I.seeContent()
    await I.waitForContentAnimations()

    await I.clickOutside()

    await I.dontSeeContent()
    await I.dontSeeBackdrop()
  })

  test("should close on escape after swipe open", async () => {
    await I.dragSwipeArea({ y: -450 })
    await I.seeContent()
    await I.waitForContentAnimations()

    await I.pressKey("Escape")

    await I.dontSeeContent()
  })

  test("should close when swiped down after swipe open", async ({ page }) => {
    await I.dragSwipeArea({ y: -450 })
    await I.seeContent()
    await I.waitForContentAnimations()

    // Past the close threshold, so the result doesn't depend on release velocity
    const height = await grabVisibleHeight(page)
    await I.dragGrabber({ y: Math.floor(height * 0.6) })

    await I.dontSeeContent()
    await I.dontSeeBackdrop()
  })

  test("should close via close button after swipe open", async () => {
    await I.dragSwipeArea({ y: -450 })
    await I.seeContent()
    await I.waitForContentAnimations()

    await I.clickCloseTrigger()

    await I.dontSeeContent()
    await I.dontSeeBackdrop()
  })
})
