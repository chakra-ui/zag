import { DialogModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let parentDialog: DialogModel
let childDialog: DialogModel

test.describe("dialog / nested", () => {
  test.beforeEach(async ({ page }) => {
    parentDialog = new DialogModel({ page, text: "Open Dialog" })
    childDialog = new DialogModel({ page, text: "Open Nested" })
    await page.goto("/dialog/nested")

    await parentDialog.clickTrigger()
    await parentDialog.seeCloseTriggerIsFocused()
    await childDialog.clickTrigger()
    await childDialog.seeCloseTriggerIsFocused()
  })

  test("Escape closes one dialog at a time", async () => {
    await childDialog.pressKey("Escape")
    await childDialog.dontSeeContent()
    await parentDialog.seeContent()
    await childDialog.seeTriggerIsFocused()

    await parentDialog.pressKey("Escape")
    await parentDialog.dontSeeContent()
    await parentDialog.seeTriggerIsFocused()
  })

  test("a press outside closes one dialog at a time", async () => {
    await childDialog.clickOutside()
    await childDialog.dontSeeContent()
    await parentDialog.seeContent()
    await childDialog.seeTriggerIsFocused()

    await parentDialog.clickOutside()
    await parentDialog.dontSeeContent()
    await parentDialog.seeTriggerIsFocused()
  })

  test("closing the parent closes the child", async ({ page }) => {
    await page.getByRole("button", { name: "Close Dialog 1" }).click()

    await childDialog.dontSeeContent()
    await parentDialog.dontSeeContent()
    await parentDialog.seeTriggerIsFocused()
  })
})
