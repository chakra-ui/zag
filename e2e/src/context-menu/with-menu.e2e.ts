import { MenuModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let menu: MenuModel
let contextMenu: MenuModel

/** Opens the menu, then right-clicks the context trigger outside it */
async function openContextOverMenu() {
  await menu.clickTrigger()
  await menu.seeContent()
  // the open menu covers the middle of the trigger
  await contextMenu.rightClickContextTrigger({ position: { x: 20, y: 80 } })
}

test.describe("context menu / with menu", () => {
  test.beforeEach(async ({ page }) => {
    menu = new MenuModel({ page, text: "Actions" })
    contextMenu = new MenuModel({ page, text: "Right Click here" })
    await page.goto("/context-menu/with-menu")
  })

  test("right-clicking outside an open menu opens the context menu and keeps it open", async () => {
    await openContextOverMenu()

    await menu.dontSeeContent()
    await contextMenu.seeContent()
    await contextMenu.seeContentIsFocused()
  })

  test("the context menu stays usable after the menu closes", async () => {
    await openContextOverMenu()
    await contextMenu.seeContentIsFocused()

    await contextMenu.pressKey("ArrowDown")
    await contextMenu.seeItemIsHighlighted("Copy")

    await contextMenu.pressKey("Enter")
    await contextMenu.dontSeeContent()
  })

  test("Escape closes only the context menu", async () => {
    await openContextOverMenu()
    await contextMenu.seeContentIsFocused()

    await contextMenu.pressKey("Escape")
    await contextMenu.dontSeeContent()
    await menu.dontSeeContent()
  })

  test("opening the menu closes an open context menu", async () => {
    await contextMenu.rightClickContextTrigger()
    await contextMenu.seeContent()

    await menu.clickTrigger()
    await contextMenu.dontSeeContent()
    await menu.seeContent()
  })

  test("right-clicking the context trigger again keeps the context menu open", async () => {
    await openContextOverMenu()
    await contextMenu.seeContent()

    await contextMenu.rightClickContextTrigger({ position: { x: 40, y: 20 } })
    await contextMenu.seeContent()
    await menu.dontSeeContent()
  })
})
