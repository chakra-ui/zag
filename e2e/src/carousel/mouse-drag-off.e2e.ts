import { CarouselModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CarouselModel

test.describe("carousel / mouse drag off", () => {
  test("dragging leaves the page", async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/mutation")

    await I.seeItemIsInView(0)

    await I.dragViewport({ x: -200, y: 0 })
    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsInView(0)
  })
})
