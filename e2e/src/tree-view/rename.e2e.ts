import { TreeViewModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

let I: TreeViewModel

test.describe("tree view / rename", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/rename")
  })

  test("F2 focuses the rename input with the node label", async () => {
    await I.clickNode("README.md")
    await I.pressKey("F2")
    await I.seeRenameInputIsFocused()
    await I.seeRenameInputValue("README.md")
  })

  test("typing a new name and pressing Enter renames the node", async () => {
    await I.clickNode("README.md")
    await I.pressKey("F2")
    await I.seeRenameInputIsFocused()
    await I.seeRenameInputValue("README.md")
    await I.type("CHANGELOG.md")
    await I.pressKey("Enter")
    await I.seeNode("CHANGELOG.md")
  })

  test("Escape keeps the old name and returns focus to the node", async () => {
    await I.clickNode("README.md")
    await I.pressKey("F2")
    await I.seeRenameInputIsFocused()

    await I.type("CHANGELOG.md")
    await I.pressKey("Escape")
    await I.seeNodeIsFocused("README.md")
    await I.dontSeeNode("CHANGELOG.md")
  })

  test("a refused name isn't saved", async () => {
    await I.clickNode("README.md")
    await I.pressKey("F2")
    await I.seeRenameInputIsFocused()

    await I.type("package.json")
    await I.pressKey("Enter")
    await I.seeNodeIsFocused("README.md")
  })

  test("an empty name keeps the input open", async () => {
    await I.clickNode("README.md")
    await I.pressKey("F2")
    await I.seeRenameInputIsFocused()

    await I.pressKey("Backspace")
    await I.pressKey("Enter")
    await I.seeRenameInputIsFocused()

    await I.pressKey("Escape")
    await I.seeNode("README.md")
  })

  test("F2 does nothing on a node that can't be renamed", async () => {
    await I.focusNode("src")
    await I.pressKey("F2")

    await I.seeNodeIsFocused("src")
    await I.dontSeeRenameInputIsFocused()
  })
})
