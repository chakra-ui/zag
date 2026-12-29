import { CarouselModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CarouselModel

test.describe("carousel / direction", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
  })

  test("rtl mode keeps trigger, keyboard, and wheel navigation in sync", async ({ controls }) => {
    await controls.select("dir", "rtl")

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await I.focusIndicator(1)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()

    await I.wheelViewport({ deltaX: -500 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)

    await I.clickPreviousTrigger()
    await I.seeIndicatorIsCurrent(1)
  })

  test("rtl mode updates the page when wheeling away from the first page", async ({ controls }) => {
    await controls.select("dir", "rtl")

    await I.wheelViewport({ deltaX: -400 })
    await I.seeIndicatorIsCurrent(1)

    await I.wheelViewport({ deltaX: 400 })
    await I.seeIndicatorIsCurrent(0)
  })

  test("dragging right goes to the next page in rtl", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await I.waitForScrollSettle()

    await I.dragViewport({ x: 320, y: 0 })
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsAtStart(2)
    await I.waitForScrollSettle()

    await I.dragViewport({ x: -320, y: 0 })
    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsAtStart(0)
  })

  test("switching dir while mid-page preserves page and remaps keyboard navigation", async ({ controls }) => {
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await controls.select("dir", "rtl")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)

    await I.focusIndicator(1)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(2)

    await controls.select("dir", "ltr")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)

    await I.focusIndicator(2)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(1)
  })
})
