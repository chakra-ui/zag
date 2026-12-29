import { ScrollAreaModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const thumb = (page: Page) => page.locator("[data-scroll-area-thumb][data-orientation=vertical]")

let I: ScrollAreaModel

test.beforeEach(async ({ page }) => {
  I = new ScrollAreaModel({ page })
})

test.describe("overflow", () => {
  test("should clear overflow once the content stops overflowing", async ({ page, ui }) => {
    await page.goto("/scroll-area/dynamic")
    await ui.clickButton("Add rows")
    await I.seeOverflow()

    await ui.clickButton("Remove rows")
    await I.dontSeeOverflow()
    await I.dontSeeScrollbar()
    await I.dontSeeViewportIsFocusable()
  })

  test("should mark the edges the content is scrolled to", async ({ page, ui }) => {
    await page.goto("/scroll-area/basic")
    await I.seeIsAtEdge("top")
    await I.dontSeeIsAtEdge("bottom")

    await ui.clickButton("Scroll to bottom")
    await I.seeIsAtEdge("bottom")
    await I.dontSeeIsAtEdge("top")
  })

  test("should size the thumb to the visible share of the content", async ({ page }) => {
    await page.goto("/scroll-area/basic")
    const expected = await page.evaluate(() => {
      const vp = document.querySelector<HTMLElement>("[data-scroll-area-viewport]")!
      const track = document.querySelector<HTMLElement>("[data-scroll-area-scrollbar][data-orientation=vertical]")!
      return Math.max(16, track.clientHeight * (vp.clientHeight / vp.scrollHeight))
    })
    const box = await thumb(page).boundingBox()
    expect(Math.abs(box!.height - expected)).toBeLessThan(2)
  })
})
