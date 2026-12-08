import { expect, test } from "../../_test"
import { DialogModel } from "@zag-js/testing/playwright"

let I: DialogModel

test.describe("dialog [non-modal]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ locator: page.getByTestId("trigger-1"), name: "1" })
    await page.goto("/dialog/non-modal")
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
    await I.clickCloseTrigger()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("should restore focus to the trigger on outside press of plain content", async ({ page }) => {
    await I.clickTrigger()
    await page.getByTestId("outside-content").click()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("should keep focus on the focusable element pressed outside", async ({ page }) => {
    await I.clickTrigger()
    await page.getByTestId("outside-input").click()
    await I.dontSeeContent()
    await expect(page.getByTestId("outside-input")).toBeFocused()
  })
})
