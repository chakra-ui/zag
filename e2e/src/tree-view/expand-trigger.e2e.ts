import { TreeViewModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

let I: TreeViewModel

test.describe("tree view / expand trigger", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/expand-trigger")
  })

  test("clicking a folder selects it without opening it", async () => {
    await I.clickNode("src")

    await I.seeNodeIsSelected("src")
    await I.dontSeeNodeIsExpanded("src")
  })

  test("clicking the expand trigger opens the folder without selecting it", async () => {
    await I.clickNodeExpandTrigger("src")
    await I.seeNodeIsExpanded("src")
    await I.dontSeeNodeIsSelected("src")

    await I.clickNodeExpandTrigger("src")
    await I.dontSeeNodeIsExpanded("src")
  })
})
