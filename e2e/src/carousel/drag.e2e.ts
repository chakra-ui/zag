import { CarouselModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { part } from "../../_utils"
import { growSlide, linkPhoto } from "./_utils"

const viewport = (page: Page) => page.locator(part("carousel", "viewport"))

let I: CarouselModel

test.describe("carousel / drag", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
  })

  test("dragging goes to the closest page, forward and back", async () => {
    await I.dragViewport({ x: -320, y: 0 })
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(0)

    await I.dragViewport({ x: -320, y: 0 })
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)

    await I.dragViewport({ x: 320, y: 0 })
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(4)
  })

  test("a short drag that rests before release keeps the page", async () => {
    await I.dragViewport({ x: -60, y: 0 })
    await I.waitForScrollSettle()

    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsAtStart(0)
  })

  test("a short flick changes the page", async () => {
    await I.flickViewport({ x: -60, y: 0 })
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsAtStart(2)
    await I.waitForScrollSettle()

    await I.flickViewport({ x: 60, y: 0 })
    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsAtStart(0)
  })

  test("a long flick moves one page, not more", async () => {
    await I.flickViewport({ x: -250, y: 0 })
    await I.waitForScrollSettle()

    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsAtStart(2)
  })

  test("snapping is off while dragging, and back on once the slides settle", async ({ page }) => {
    await I.pressViewport()
    await I.movePointerBy({ x: -20, y: 0 })
    await expect(viewport(page)).toHaveCSS("scroll-snap-type", "none")

    await I.releasePointer()
    await I.waitForScrollSettle()
    await expect(viewport(page)).toHaveCSS("scroll-snap-type", "x mandatory")
  })

  test("slides changing content and size don't interrupt a drag", async ({ page, ui }) => {
    await I.pressViewport()
    await I.movePointerBy({ x: -200, y: 0 })
    await ui.afterNextPaint()
    await I.dontSeeScrollPosition({ left: 0, top: 0 })
    const position = await I.grabScrollPosition()

    await growSlide({ page, index: 0 })
    await ui.afterNextPaint()
    await I.seeScrollPosition(position)

    await I.releasePointer()
  })

  test("a new drag while the slides settle takes over", async ({ page }) => {
    // Relative to the viewport, so the second drag ends nearest the last page
    const width = await viewport(page).evaluate((el) => el.clientWidth)

    await I.dragViewport({ x: -Math.round(width * 0.6), y: 0 })
    await I.dragViewport({ x: -width, y: 0 })

    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
  })

  test("an indicator click while the slides settle wins", async () => {
    await I.dragViewport({ x: -320, y: 0 })
    await I.clickIndicator(2)
    await I.waitForScrollSettle()

    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
  })

  test("dragging past either end keeps the page", async () => {
    await I.dragViewport({ x: 420, y: 0 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)

    await I.clickIndicator(2)
    await I.waitForScrollSettle()

    await I.dragViewport({ x: -420, y: 0 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
  })

  test("a dragged link isn't followed, a clicked one is", async ({ page, controls }) => {
    // One slide per page puts the photo under the pointer, not the gap between two
    await controls.num("slidesPerPage", "1")
    await I.waitForScrollSettle()
    await linkPhoto({ page, index: 0 })

    // Ends over the same link
    await I.dragViewport({ x: -120, y: 0 })
    await I.waitForScrollSettle()
    expect(page.url()).not.toContain("#followed")

    await I.pressViewport()
    await I.releasePointer()
    await expect(page).toHaveURL(/#followed$/)
  })
})
