import { CarouselModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CarouselModel

test.describe("carousel / resize", () => {
  test("resizing keeps the page", async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 })
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")

    await I.clickNextTrigger()
    await I.waitForScrollSettle()

    await page.setViewportSize({ width: 700, height: 800 })
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(1)
  })

  test("resizing during a page change still lands on the page", async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 })
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
    await I.seeItemIsInView(0)

    await I.clickNextTrigger()
    await I.dontSeeScrollPosition({ left: 0, top: 0 })

    await page.setViewportSize({ width: 700, height: 800 })
    await I.waitForScrollSettle()

    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsAtStart(2)
  })
})
