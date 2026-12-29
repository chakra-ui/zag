import { CarouselModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CarouselModel

test.describe("carousel / autoplay", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new CarouselModel({ page })
    await ui.installClock()
    await page.goto("/carousel/basic")
  })

  test("moves to the next page until it's stopped", async ({ controls, ui }) => {
    await controls.bool("loop", true)

    await I.clickAutoplayTrigger()
    await I.seeIsPlaying()

    await ui.moveCursorTo({ x: 0, y: 0 })

    await ui.advanceTime(4500)
    await I.seeIndicatorIsCurrent(1)

    await I.clickAutoplayTrigger()
    await I.dontSeeIsPlaying()

    await ui.moveCursorTo({ x: 0, y: 0 })

    await ui.advanceTime(10_000)
    await I.seeIndicatorIsCurrent(1)
  })

  test("holds while the pointer is over the carousel", async ({ controls, ui }) => {
    await controls.bool("loop", true)

    await I.clickAutoplayTrigger()
    await I.seeIsPlaying()

    await ui.moveCursorTo({ x: 0, y: 0 })

    await ui.advanceTime(4500)
    await I.seeIndicatorIsCurrent(1)

    await I.hoverViewport()
    await ui.advanceTime(10_000)
    await I.seeIndicatorIsCurrent(1)
    await I.seeIsPlaying()

    await ui.moveCursorTo({ x: 0, y: 0 })
    await ui.advanceTime(4500)
    await I.seeIndicatorIsCurrent(2)
  })

  test("slides are announced only while autoplay is off", async () => {
    await I.seeSlidesAreAnnounced()

    await I.clickAutoplayTrigger()
    await I.dontSeeSlidesAreAnnounced()

    await I.clickAutoplayTrigger()
    await I.seeSlidesAreAnnounced()
  })
})
