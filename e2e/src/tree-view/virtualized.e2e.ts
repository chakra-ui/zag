import { TreeViewModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

let I: TreeViewModel

test.describe("tree view / virtualized", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/virtualized")
  })

  test("End and Home reach nodes that aren't rendered yet", async () => {
    await I.focusNode("folder-0")
    await I.dontSeeNode("folder-49")

    await I.pressKey("End")
    await I.seeNodeIsFocused("folder-49")

    await I.pressKey("Home")
    await I.seeNodeIsFocused("folder-0")
  })

  test("typeahead reaches a node that isn't rendered yet", async () => {
    await I.focusNode("folder-0")

    await I.type("folder-45")
    await I.seeNodeIsFocused("folder-45")
  })

  test("a folder opened at the end can be navigated into", async () => {
    await I.focusNode("folder-0")
    await I.pressKey("End")
    await I.seeNodeIsFocused("folder-49")

    await I.pressKey("ArrowRight")
    await I.seeNodeIsExpanded("folder-49")

    await I.pressKey("End")
    await I.seeNodeIsFocused("file-19.ts")
  })
})
