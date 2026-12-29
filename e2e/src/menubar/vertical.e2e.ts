import { MenubarModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: MenubarModel

test.describe("menubar / vertical orientation", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenubarModel({ page })
    await page.goto("/menubar/vertical")
  })

  test("Up/Down move focus between triggers without opening", async () => {
    await I.focusTrigger("File")
    await I.pressKey("ArrowDown")
    await I.seeTriggerIsFocused("Edit")
    await I.dontSeeContent("Edit")
    await I.pressKey("ArrowUp")
    await I.seeTriggerIsFocused("File")
  })

  test("ArrowRight opens the focused menu (fly-out)", async () => {
    await I.focusTrigger("Edit")
    await I.pressKey("ArrowRight")
    await I.seeContent("Edit")
  })

  test("ArrowLeft closes the menu back to its trigger", async () => {
    await I.focusTrigger("Edit")
    await I.pressKey("ArrowRight")
    await I.seeContentIsFocused("Edit")
    await I.pressKey("ArrowLeft")
    await I.dontSeeContent("Edit")
    await I.seeTriggerIsFocused("Edit")
  })

  test("switching siblings: close to trigger, step down, reopen", async () => {
    await I.focusTrigger("Edit")
    await I.pressKey("ArrowRight")
    await I.seeContentIsFocused("Edit")
    await I.pressKey("ArrowLeft")
    await I.seeTriggerIsFocused("Edit")
    await I.pressKey("ArrowDown")
    await I.seeTriggerIsFocused("View")
    await I.pressKey("ArrowRight")
    await I.seeContent("View")
    await I.dontSeeContent("Edit")
  })
})
