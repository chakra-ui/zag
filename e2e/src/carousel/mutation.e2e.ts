import { CarouselModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CarouselModel

test.describe("carousel / changing slides", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/mutation")
  })

  test("an added slide gets a page once it fills one", async ({ ui }) => {
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)
    await I.seeNextTriggerIsDisabled()

    await ui.clickButton("Add slide")
    await ui.clickButton("Add slide")
    await I.seeNumberOfItems(6)
    await I.seeIndicatorIsCurrent(1)

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()
    await I.seeItemIsInView(5)
  })

  test("removing the current page's slides goes to the last page left", async ({ ui }) => {
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await ui.clickButton("Remove slide")
    await ui.clickButton("Remove slide")
    await I.seeNumberOfItems(2)
    await I.seeIndicatorIsCurrent(0)
    await I.seePreviousTriggerIsDisabled()
    await I.seeNextTriggerIsDisabled()
  })
})
