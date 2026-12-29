import { TreeViewModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

let I: TreeViewModel

test.describe("tree view / expand all + collapse all", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/basic")
  })

  test("expand all button", async ({ ui }) => {
    await ui.clickButton("Expand all")
    await I.seeAllBranchesAreExpanded()

    await ui.clickButton("Collapse all")
    await I.seeAllBranchesAreCollapsed()
  })
})
