import { DialogModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DialogModel

test.describe("dialog / alert dialog", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ page })
    await page.goto("/dialog/alert-dialog")
    await I.clickTrigger()
  })

  test("is an alertdialog named by its title and described by its description", async () => {
    await I.seeContentRole("alertdialog")
    await I.seeContentIsLabelled()
  })

  test("focuses the close trigger, not the first control", async () => {
    await I.seeCloseTriggerIsFocused()
  })

  test("keeps focus where it was on a press outside", async () => {
    await I.seeCloseTriggerIsFocused()

    await I.clickOutside()
    await I.seeContent()
    await I.seeCloseTriggerIsFocused()
  })

  test("stays open on a press outside, and closes with Escape", async () => {
    await I.clickOutside()
    await I.seeContent()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })
})
