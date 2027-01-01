import { expect, test } from "../../_test"
import { DialogModel } from "@zag-js/testing/playwright"

let I: DialogModel

test.describe("dialog / non-modal", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ locator: page.getByTestId("trigger-1") })
    await page.goto("/dialog/non-modal")
  })

  test("returns focus to the trigger on Escape", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("returns focus to the trigger on close", async () => {
    await I.clickTrigger()
    await I.clickCloseTrigger()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("returns focus to the trigger on a press on plain content outside", async ({ page }) => {
    await I.clickTrigger()
    await page.getByTestId("outside-content").click()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("keeps focus on the element pressed outside", async ({ page }) => {
    await I.clickTrigger()
    await page.getByTestId("outside-input").click()
    await I.dontSeeContent()
    await expect(page.getByTestId("outside-input")).toBeFocused()
  })

  test("closes on Escape while focus is outside", async ({ page }) => {
    const input = page.getByPlaceholder("Type something...")

    await I.clickTrigger()
    await I.seeFocusInside()
    await input.focus()
    await I.seeContent()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await expect(input).toBeFocused()
  })
})
