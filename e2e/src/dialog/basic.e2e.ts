import { DialogModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DialogModel

test.describe("dialog / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ page })
    await page.goto("/dialog/basic")
  })

  test("has no accessibility violations", async () => {
    await I.clickTrigger()
    await I.checkAccessibility()
  })

  test("is named by its title and described by its description", async () => {
    await I.clickTrigger()
    await I.seeContentIsLabelled()
  })

  test("focuses the first control when it opens", async ({ page }) => {
    await I.clickTrigger()
    await expect(page.getByPlaceholder("Enter name...")).toBeFocused()
  })

  test("opens with Enter and closes with Escape", async () => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeFocusInside()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("closes from the close trigger", async () => {
    await I.clickTrigger()
    await I.clickCloseTrigger()

    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("closes on a press outside", async () => {
    await I.clickTrigger()
    await I.seeContent()

    await I.clickOutside()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("stays open when a press inside, like a text selection, ends outside", async () => {
    await I.clickTrigger()

    await I.pressContent()
    await I.movePointerOutside()
    await I.releasePointer()

    await I.seeContent()
    await I.seeFocusInside()
  })

  test("keeps Tab inside, in both directions", async ({ page }) => {
    await I.clickTrigger()
    const input = page.getByPlaceholder("Enter name...")
    await expect(input).toBeFocused()

    await I.pressKey("Shift+Tab")
    await I.seeCloseTriggerIsFocused()

    await I.pressKey("Tab")
    await expect(input).toBeFocused()
  })
})
