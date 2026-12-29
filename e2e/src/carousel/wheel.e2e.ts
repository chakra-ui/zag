import { CarouselModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CarouselModel

test.describe("carousel / wheel", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
  })

  test("a drag after a wheel scroll starts from the new page", async () => {
    await I.wheelViewport({ deltaX: 500 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)

    await I.dragViewport({ x: -320, y: 0 })
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
  })

  test("wheeling past either end keeps the page", async () => {
    await I.wheelViewport({ deltaX: -500 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)

    await I.clickIndicator(2)
    await I.waitForScrollSettle()
    await I.seeNextTriggerIsDisabled()

    await I.wheelViewport({ deltaX: 500 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
  })
})
