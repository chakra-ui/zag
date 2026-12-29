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
})
