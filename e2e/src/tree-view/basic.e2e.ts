import { TreeViewModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

let I: TreeViewModel

test.describe("tree view / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("clicking on a node selects it", async () => {
    await I.clickNode("panda.config.ts")
    await I.seeNodeIsSelected("panda.config.ts")
  })

  test("If no selection, first node should be added to tab sequence", async () => {
    await I.seeNodeIsTabbable("node_modules")
  })

  test("If selection exists, first selected node should be added to tab sequence", async () => {
    await I.clickNode("panda.config.ts")
    await I.seeNodeIsTabbable("panda.config.ts")
    await I.clickOutside()
    await I.seeNodeIsTabbable("panda.config.ts")
  })

  test("expand/collapse all button", async ({ ui }) => {
    await ui.clickButton("Expand all")
    await I.seeNodeIsExpanded("node_modules")
    await I.seeNodeIsExpanded("src")
    await I.seeNodeIsExpanded("@types")
  })

  test("select all button", async ({ controls, ui }) => {
    await controls.select("selectionMode", "multiple")
    await ui.clickButton("Select all")
    await I.seeNodeIsSelected("node_modules")
    await I.seeNodeIsSelected("src")
    await I.seeNodeIsSelected("panda.config.ts")
    await I.seeNodeIsSelected("package.json")
    await I.seeNodeIsSelected("renovate.json")
    await I.seeNodeIsSelected("README.md")
  })
})
