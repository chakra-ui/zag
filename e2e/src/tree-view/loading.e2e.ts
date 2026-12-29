import { TreeViewModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

let I: TreeViewModel

test.describe("tree view / loading", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/async")
  })

  test("a folder opens once its files have loaded", async () => {
    await I.clickNode("src")
    await I.seeNodeIsLoading("src")
    await I.dontSeeNodeIsExpanded("src")

    await I.seeNodeIsExpanded("src")
    await I.dontSeeNodeIsLoading("src")
    await I.seeNode("app.tsx")
  })

  test("a folder that fails to load stays closed, and opens on the next try", async ({ ui }) => {
    await I.clickNode("private")
    await ui.see("Couldn't load private")
    await I.dontSeeNodeIsLoading("private")
    await I.dontSeeNodeIsExpanded("private")

    await I.clickNode("private")
    await I.seeNodeIsExpanded("private")
    await I.seeNode("secrets.txt")
  })

  test("a folder collapsed while it loads stays closed", async ({ ui }) => {
    await ui.clickButton("Expand node_modules")
    await I.seeNodeIsLoading("node_modules")

    await ui.clickButton("Collapse node_modules")
    await I.dontSeeNodeIsLoading("node_modules")

    // Loads after the cancelled one would have finished
    await I.clickNode("src")
    await I.seeNodeIsExpanded("src")
    await I.dontSeeNodeIsExpanded("node_modules")
  })
})
