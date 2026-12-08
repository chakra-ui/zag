import { DrawerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DrawerModel

test.describe("drawer / non-modal", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/non-modal")
  })

  test("should restore focus to the trigger on escape", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("should restore focus to the trigger on close", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickCloseTrigger()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })
})
