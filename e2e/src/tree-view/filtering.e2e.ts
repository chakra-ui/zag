import { TreeViewModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

let I: TreeViewModel

test.describe("tree view / filtering", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/filtering")
  })

  test("keeps the folders a match is in, and opens them", async ({ page }) => {
    await page.getByLabel("Search files").fill("REACT")

    await I.seeNodes(["node_modules", "@types", "react", "react-dom"])
  })

  test("clearing the search brings every node back", async ({ page }) => {
    await page.getByLabel("Search files").fill("react")
    await I.dontSeeNode("package.json")

    await page.getByLabel("Search files").fill("")
    await I.seeNodes(["node_modules", "src", "panda.config.ts", "package.json", "renovate.json", "README.md"])
  })

  test("shows no nodes when nothing matches", async ({ page }) => {
    await page.getByLabel("Search files").fill("zzz")

    await I.seeNodes([])
  })

  test("the tree stays reachable by Tab once the focused node is filtered out", async ({ page }) => {
    await I.clickNode("README.md")
    await page.getByLabel("Search files").fill("app")
    await I.seeNodes(["src", "app.tsx"])

    await I.pressKey("Tab")
    await I.seeNodeIsFocused("src")
  })
})
