import { DialogModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { dropFocusedElement } from "../../_utils"

let I: DialogModel

test.describe("dialog / focus recovery", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ page, text: "Open Dialog" })
    await page.goto("/dialog/nested")

    await I.clickTrigger()
    await I.seeCloseTriggerIsFocused()
  })

  test("removing the focused element keeps focus in the dialog", async ({ page }) => {
    await dropFocusedElement(page, "remove")

    await I.seeContent()
    await I.seeFocusInside()
  })

  test("hiding the focused element keeps focus in the dialog", async ({ page }) => {
    await dropFocusedElement(page, "hide")

    await I.seeContent()
    await I.seeFocusInside()
  })
})
