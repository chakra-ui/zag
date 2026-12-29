import { ScrollAreaModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ScrollAreaModel

test.beforeEach(async ({ page }) => {
  I = new ScrollAreaModel({ page })
})

test.describe("scrolling state", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/scroll-area/basic")
  })

  test("should only mark the axis being scrolled", async () => {
    await I.wheelViewport({ deltaY: 100 })
    await I.seeIsScrolling()
    await I.dontSeeIsScrolling({ orientation: "horizontal" })
  })

  test("should clear the scrolling mark once scrolling stops", async () => {
    await I.wheelViewport({ deltaY: 100 })
    await I.seeIsScrolling()
    await I.dontSeeIsScrolling()
  })
})
