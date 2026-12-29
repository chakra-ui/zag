import { CarouselModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { part } from "../../_utils"

const viewport = (page: Page) => page.locator(part("carousel", "viewport"))

let I: CarouselModel

test.describe("carousel / reduced motion", () => {
  test("the page changes without scrolling through", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
    await I.seeItemIsInView(0)

    await viewport(page).evaluate((el) => {
      const positions: number[] = []
      Object.assign(window, { positions })
      el.addEventListener("scroll", () => positions.push(el.scrollLeft))
    })
    await I.clickNextTrigger()
    await I.seeItemIsInView(2)
    expect(await page.evaluate(() => (window as unknown as { positions: number[] }).positions.length)).toBe(1)
  })
})
