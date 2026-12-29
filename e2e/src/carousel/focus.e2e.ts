import { CarouselModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"
import { addField } from "./_utils"

let I: CarouselModel

test.describe("carousel / focus", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
  })

  test("the next trigger keeps focus on the last page", async () => {
    await I.focusNextTrigger()
    await I.pressKey("Enter")
    await I.seeIndicatorIsCurrent(1)

    await I.pressKey("Enter")
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()
    await I.seeNextTriggerIsFocused()

    await I.pressKey("Enter")
    await I.seeIndicatorIsCurrent(2)
  })

  test("the previous trigger keeps focus on the first page", async () => {
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await I.focusPreviousTrigger()
    await I.pressKey("Enter")
    await I.seeIndicatorIsCurrent(0)
    await I.seePreviousTriggerIsDisabled()
    await I.seePreviousTriggerIsFocused()
  })

  test("the viewport is a tab stop only while the slides have no controls", async ({ page }) => {
    await I.seeViewportIsTabStop()

    await addField({ page, index: 5 })
    await I.dontSeeViewportIsTabStop()
  })

  test("tabbing to a slide out of view goes to its page", async ({ page }) => {
    const field = await addField({ page, index: 5 })

    await I.focusNextTrigger()
    await I.pressKey("Shift+Tab")
    await expect(field).toBeFocused()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(5)
  })

  test("pressing a field in a slide out of view leaves the page", async ({ page }) => {
    const field = await addField({ page, index: 5 })

    // A press focuses without scrolling
    await field.dispatchEvent("pointerdown", { pointerType: "mouse" })
    await field.evaluate((el) => el.focus({ preventScroll: true }))
    await expect(field).toBeFocused()
    await I.seeIndicatorIsCurrent(0)
  })
})
