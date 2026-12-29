import { CarouselModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CarouselModel

test.describe("carousel / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/controlled")
  })

  test("triggers, indicators and drags update the state", async ({ ui }) => {
    await I.clickNextTrigger()
    await ui.see("Page 2, slideshow off")
    await I.seeItemIsAtStart(2)

    await I.clickIndicator(2)
    await ui.see("Page 3, slideshow off")

    await I.waitForScrollSettle()

    await I.dragViewport({ x: 320, y: 0 })
    await ui.see("Page 2, slideshow off")
    await I.seeItemIsAtStart(2)
  })

  test("a flick updates the state", async ({ ui }) => {
    await I.flickViewport({ x: -60, y: 0 })
    await ui.see("Page 2, slideshow off")
    await I.seeItemIsAtStart(2)
  })

  test("setting the page from state scrolls to it", async ({ ui }) => {
    await ui.clickButton("Last page")
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsAtStart(4)
    await I.seeNextTriggerIsDisabled()

    await ui.clickButton("First page")
    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsAtStart(0)
    await I.seePreviousTriggerIsDisabled()
  })

  test("setting the page while the slides move wins", async ({ ui }) => {
    await I.clickNextTrigger()
    await ui.clickButton("Last page")
    await I.waitForScrollSettle()

    await ui.see("Page 3, slideshow off")
    await I.seeItemIsAtStart(4)
  })

  test("setting the page while a drag settles wins", async ({ ui }) => {
    await I.dragViewport({ x: -320, y: 0 })
    await ui.clickButton("Last page")
    await I.waitForScrollSettle()

    await ui.see("Page 3, slideshow off")
    await I.seeItemIsAtStart(4)
  })

  test("autoplay starts and stops from state and from the trigger", async ({ ui }) => {
    await ui.clickButton("Start slideshow")
    await I.seeIsPlaying()

    await I.clickAutoplayTrigger()
    await I.dontSeeIsPlaying()
    await ui.see("Page 1, slideshow off")

    await I.clickAutoplayTrigger()
    await I.seeIsPlaying()
    await ui.see("Page 1, slideshow on")

    await ui.clickButton("Stop slideshow")
    await I.dontSeeIsPlaying()
  })
})
