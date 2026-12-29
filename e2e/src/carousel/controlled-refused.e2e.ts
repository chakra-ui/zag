import { CarouselModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { delayFrames } from "../../_utils"

let I: CarouselModel

test.describe("carousel / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/controlled-refused")
  })

  test("a refused scroll goes back to the kept page", async () => {
    await I.clickNextTrigger()
    await I.seeItemIsInView(1)
    await I.waitForScrollSettle()
    const kept = await I.grabScrollPosition()

    await I.dragViewport({ x: -400, y: 0 })
    await I.seeIndicatorIsCurrent(1)
    await I.seeScrollPosition(kept)
  })

  test("late frames: a new drag isn't scrolled away", async ({ page, ui }) => {
    await delayFrames(page, 600)

    await I.wheelViewport({ deltaX: 2000 })
    await I.waitForScrollSettle()
    const scrolled = await I.grabScrollPosition()

    await I.pressViewport()
    // Past the late frame that would scroll back
    await ui.wait(900)
    await I.seeScrollPosition(scrolled)

    await I.releasePointer()
    await I.seeScrollPosition({ left: 0, top: 0 })
  })

  test("an accepted scroll stays on its page", async () => {
    await I.dragViewport({ x: -400, y: 0 })
    await I.waitForScrollSettle()

    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(1)
  })
})
