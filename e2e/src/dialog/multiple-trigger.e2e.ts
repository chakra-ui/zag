import { DialogModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

const alice = { value: "1" }
const bob = { value: "2" }

let I: DialogModel

test.describe("dialog / multiple triggers", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ locator: page.getByRole("table") })
    await page.goto("/dialog/multiple-trigger")
  })

  test("shows the content of the trigger that opened it", async () => {
    await I.clickTrigger(alice)
    await I.seeInContent("Alice Johnson")

    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.clickTrigger(bob)
    await I.seeInContent("Bob Smith")
  })

  test("returns focus to the trigger that opened it", async () => {
    await I.clickTrigger(bob)
    await I.seeFocusInside()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused(bob)
  })

  test("opens with Space", async () => {
    await I.focusTrigger(alice)
    await I.pressKey(" ")
    await I.seeInContent("Alice Johnson")
  })

  test("opens with Enter after tabbing to another trigger", async () => {
    await I.focusTrigger(alice)
    await I.pressKey("Tab")
    await I.seeTriggerIsFocused(bob)

    await I.pressKey("Enter")
    await I.seeInContent("Bob Smith")

    await I.clickCloseTrigger()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused(bob)
  })

  test("marks only the trigger that opened it as expanded and current", async () => {
    await I.clickTrigger(bob)

    await I.seeTriggerIsExpanded(bob)
    await I.seeTriggerIsCurrent(bob)

    await I.dontSeeTriggerIsExpanded(alice)
    await I.dontSeeTriggerIsCurrent(alice)
  })
})
