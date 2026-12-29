import { CarouselModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CarouselModel

test.describe("carousel / slides per move", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
  })

  test("slidesPerMove='auto' advances by slidesPerPage", async ({ controls }) => {
    await controls.select("slidesPerMove", "auto")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)

    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(1)
  })

  test("slidesPerMove='1' advances one slide per page transition", async ({ controls }) => {
    await controls.select("slidesPerMove", "1")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)

    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(1)
    await I.seeItemIsInView(2)
    await I.dontSeeItemIsInView(0)

    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(1)
  })

  test("slidesPerMove='2' advances two slides per page transition", async ({ controls }) => {
    await controls.select("slidesPerMove", "2")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)

    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(1)

    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
    await I.dontSeeItemIsInView(3)
  })

  test("changing slidesPerMove at runtime while mid-page clamps to valid page and keeps controls in sync", async ({
    controls,
  }) => {
    await controls.select("slidesPerMove", "1")
    await I.waitForScrollSettle()

    await I.clickIndicator(4)
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(4)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)

    await controls.select("slidesPerMove", "2")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
    await I.seeNextTriggerIsDisabled()
  })

  test("changing slidesPerPage at runtime clamps and preserves coherent page state", async ({ controls }) => {
    await I.clickIndicator(2)
    await I.seeIndicatorIsCurrent(2)

    await I.waitForScrollSettle()

    await controls.num("slidesPerPage", "3")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(3)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
    await I.seeNextTriggerIsDisabled()

    await controls.num("slidesPerPage", "1")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
    await I.dontSeePreviousTriggerIsDisabled()
    await I.dontSeeNextTriggerIsDisabled()

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(2)
  })
})
