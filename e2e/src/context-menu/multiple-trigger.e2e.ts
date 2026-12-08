import { MenuModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: MenuModel

test.describe("context menu / multiple triggers", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ locator: page.locator("main") })
    await page.goto("/context-menu/multiple-trigger")
  })

  test("should open menu on right-click", async () => {
    await I.rightClickContextTrigger({ value: "1" })
    await I.seeContent()
    await I.seeContentIsFocused()
  })

  test("should switch triggers and reposition on right-click", async () => {
    await I.rightClickContextTrigger({ value: "1" })
    await I.seeContent()
    const before = await I.grabPositionerBox()

    // The menu stays open and moves to the second trigger
    await I.rightClickContextTrigger({ value: "2" })
    await I.seeContent()
    await I.seeContentIsFocused()
    await expect.poll(() => I.grabPositionerBox()).not.toEqual(before)
  })

  test("should reflect trigger data in menu content", async () => {
    // "Documents" folder
    await I.rightClickContextTrigger({ value: "1" })
    await I.seeItem("Open Folder")

    await I.pressKey("Escape")
    await I.dontSeeContent()

    // "report.pdf" file
    await I.rightClickContextTrigger({ value: "3" })
    await I.seeItem("Open File")
  })

  test("should set data-current on the active trigger", async () => {
    await I.rightClickContextTrigger({ value: "2" })

    await I.seeContextTriggerIsCurrent({ value: "2" })
    await I.dontSeeContextTriggerIsCurrent({ value: "1" })
  })

  test("should close menu on left-click", async () => {
    await I.rightClickContextTrigger({ value: "1" })
    await I.seeContent()

    await I.clickContextTrigger({ value: "1" })
    await I.dontSeeContent()
  })

  test("should close menu on escape", async () => {
    await I.rightClickContextTrigger({ value: "3" })
    await I.seeContent()

    await I.pressKey("Escape")
    await I.dontSeeContent()
  })

  test("should return focus to the trigger that opened the menu", async ({ page }) => {
    // Shift+F10 doesn't fire `contextmenu` on every platform, so dispatch it on the focused trigger
    const trigger = page.locator('[data-menu-context-trigger][data-value="2"]')
    await trigger.evaluate((el) => {
      el.tabIndex = 0
      el.focus()
    })
    await trigger.dispatchEvent("contextmenu", { button: -1 })
    await I.seeContentIsFocused()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeContextTriggerIsFocused({ value: "2" })
  })
})
