import { DrawerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"
import { realTouchSwipe } from "../../_utils"

let I: DrawerModel

test.describe("drawer / cross-axis scroll", () => {
  test.use({ hasTouch: true })

  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/cross-axis-scroll")
  })

  test("a sideways swipe scrolls the carousel and leaves the drawer in place", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    const dialog = page.getByRole("dialog")
    await I.waitForContentAnimations()
    const resting = await dialog.boundingBox()

    const carousel = page.getByTestId("horizontal-scroll")
    await realTouchSwipe(page, carousel, "left", 150)

    await expect.poll(() => carousel.evaluate((el) => el.scrollLeft)).toBeGreaterThan(50)
    expect(await dialog.boundingBox()).toEqual(resting)
  })

  test("a swipe down on the carousel closes the drawer", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForContentAnimations()

    await realTouchSwipe(page, page.getByTestId("horizontal-scroll"), "down", 450)

    await I.dontSeeContent()
  })
})
