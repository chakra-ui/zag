import { MenubarModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: MenubarModel

test.describe("menubar / nested submenu", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenubarModel({ page })
    await page.goto("/menubar/nested")
  })

  test("ArrowRight on a submenu trigger opens the submenu instead of switching menus", async () => {
    await I.clickTrigger("Edit")
    await I.seeContentIsFocused("Edit")
    // last item is the "Find" submenu trigger
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Find", { menu: "Edit" })
    await I.pressKey("ArrowRight")
    await I.seeContent(["Edit", "Find"])
    await I.seeContent("Edit")
    await I.dontSeeContent("View")
  })

  test("ArrowLeft inside the submenu closes it back to the parent menu", async () => {
    await I.clickTrigger("Edit")
    await I.seeContentIsFocused("Edit")
    await I.pressKey("ArrowUp")
    await I.pressKey("ArrowRight")
    await I.seeContentIsFocused(["Edit", "Find"])
    await I.pressKey("ArrowLeft")
    await I.dontSeeContent(["Edit", "Find"])
    await I.seeContent("Edit")
    await I.dontSeeContent("File")
  })

  test("ArrowRight on a regular item still switches to the next menu", async () => {
    await I.clickTrigger("Edit")
    await I.seeContentIsFocused("Edit")
    await I.pressKey("Home")
    await I.seeItemIsHighlighted("Undo", { menu: "Edit" })
    await I.pressKey("ArrowRight")
    await I.dontSeeContent("Edit")
    await I.seeContent("View")
  })

  test("ArrowRight on a leaf item inside the submenu closes the chain and switches to the next menu", async () => {
    await I.clickTrigger("Edit")
    await I.seeContentIsFocused("Edit")
    await I.pressKey("ArrowUp")
    await I.pressKey("ArrowRight")
    await I.seeContentIsFocused(["Edit", "Find"])
    await I.seeItemIsHighlighted("Find...", { menu: ["Edit", "Find"] })
    // leaf item -> closes the submenu and parent, opens the next menubar menu
    await I.pressKey("ArrowRight")
    await I.dontSeeContent(["Edit", "Find"])
    await I.dontSeeContent("Edit")
    await I.seeContent("View")
  })
})
