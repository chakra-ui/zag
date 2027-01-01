import { DialogModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DialogModel

test.describe("dialog / touch", () => {
  test.use({ hasTouch: true })

  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ page, interactionType: "touch" })
    await page.goto("/dialog/basic")
  })

  test("focuses the content, so no keyboard slides up", async () => {
    await I.clickTrigger()
    await I.seeContentIsFocused()
  })

  test("closes on a tap outside", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()

    await page.touchscreen.tap(1, 1)
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })
})
