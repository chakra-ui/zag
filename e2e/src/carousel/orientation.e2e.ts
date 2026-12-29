import { CarouselModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CarouselModel

test.describe("carousel / orientation", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
  })

  test("vertical orientation supports wheel, drag, and keyboard page updates", async ({ controls }) => {
    await controls.select("orientation", "vertical")

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await I.focusIndicator(1)
    await I.pressKey("ArrowDown")
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()

    await I.wheelViewport({ deltaY: 500 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)

    await I.dragViewport({ x: 0, y: 320 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
  })

  test("switching orientation while on page 2 keeps page state and navigation coherent", async ({ controls }) => {
    await I.clickIndicator(2)
    await I.seeIndicatorIsCurrent(2)

    await I.waitForScrollSettle()

    await controls.select("orientation", "vertical")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()

    await I.clickPreviousTrigger()
    await I.seeIndicatorIsCurrent(1)

    await controls.select("orientation", "horizontal")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(2)
  })
})
