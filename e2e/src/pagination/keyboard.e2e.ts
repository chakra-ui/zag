import { PaginationModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: PaginationModel

test.beforeEach(async ({ page }) => {
  I = new PaginationModel({ page })
  await page.goto("/pagination/basic")
})

test.describe("pagination / keyboard", () => {
  test("Enter on a focused page goes to that page", async () => {
    await I.focusItem(3)
    await I.pressKey("Enter")
    await I.seeItemIsCurrent(3)
  })

  test("Space on a focused page goes to that page", async () => {
    await I.focusItem(3)
    await I.pressKey(" ")
    await I.seeItemIsCurrent(3)
  })

  test("pressing a page keeps focus on it as the range moves", async () => {
    await I.focusItem(5)
    await I.pressKey("Enter")
    await I.seeItemIsCurrent(5)
    await I.seeItemIsFocused(5)
  })

  test("Previous at the first page stays focusable and does nothing", async () => {
    await I.seeTriggerIsDisabled("previous")
    await I.focusTrigger("previous")
    await I.pressKey("Enter")
    await I.seeTriggerIsFocused("previous")
    await I.seeItemIsCurrent(1)
  })

  test("pressing Previous onto the first page keeps focus on it", async () => {
    await I.clickItem(2)
    await I.focusTrigger("previous")
    await I.pressKey("Enter")
    await I.seeItemIsCurrent(1)
    await I.seeTriggerIsFocused("previous")
    await I.seeTriggerIsDisabled("previous")
  })

  test("pressing Next onto the last page keeps focus on it", async () => {
    await I.clickItem(100)
    await I.clickTrigger("previous")
    await I.focusTrigger("next")
    await I.pressKey("Enter")
    await I.seeItemIsCurrent(100)
    await I.seeTriggerIsFocused("next")
    await I.seeTriggerIsDisabled("next")
  })
})
