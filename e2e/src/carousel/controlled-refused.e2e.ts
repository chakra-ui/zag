import { CarouselModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { delayFrames, part } from "../../_utils"

const viewport = (page: Page) => page.locator(part("carousel", "viewport"))

let I: CarouselModel

test.describe("carousel / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/controlled-refused")
  })

  test("a refused scroll goes back to the kept page", async ({ page }) => {
    await I.clickNextTrigger()
    await I.seeItemIsInView(1)
    await I.waitForScrollSettle()

    const kept = await viewport(page).evaluate((el) => el.scrollLeft)
    await I.dragViewport({ x: -400, y: 0 })

    await I.seeIndicatorIsCurrent(1)
    await expect.poll(() => viewport(page).evaluate((el) => el.scrollLeft)).toBe(kept)
  })

  test("late frames: a new drag isn't scrolled away", async ({ page }) => {
    await delayFrames(page, 600)

    await viewport(page).hover()
    await page.mouse.wheel(2000, 0)
    await page.waitForTimeout(500)

    const scrolled = await viewport(page).evaluate((el) => el.scrollLeft)
    await page.mouse.down()
    await page.waitForTimeout(900)
    expect(await viewport(page).evaluate((el) => el.scrollLeft)).toBe(scrolled)

    await page.mouse.up()
    await expect.poll(() => viewport(page).evaluate((el) => el.scrollLeft)).toBe(0)
  })

  test("an accepted scroll stays on its page", async () => {
    await I.dragViewport({ x: -400, y: 0 })
    await I.waitForScrollSettle()

    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(1)
  })
})
