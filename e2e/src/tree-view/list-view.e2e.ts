import { TreeViewModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

/** The list view example's Tree / List toggle */
const switchView = (page: Page, view: "Tree" | "List") => page.getByRole("button", { name: view, exact: true }).click()

const focusButton = (page: Page, name: string) => page.getByRole("button", { name }).first().focus()

let I: TreeViewModel

test.describe("tree-view / list view", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/list-view")
  })

  test("falls back to the first row when the focused folder is not in the list", async ({ page }) => {
    await I.clickNode("src")
    await switchView(page, "List")
    await I.pressKey("Tab")
    await I.seeNodeIsFocused("node_modules/zag-js")
    await I.pressKey("ArrowDown")
    await I.seeNodeIsFocused("node_modules/panda")
    await I.pressKey("End")
    await I.seeNodeIsFocused("README.md")
  })

  test("falls back to the first row when the focused file is collapsed in the tree", async ({ page }) => {
    await switchView(page, "List")
    await I.clickNode("src/index.ts")
    await switchView(page, "Tree")
    await focusButton(page, "List")
    await I.pressKey("Tab")
    await I.seeNodeIsFocused("node_modules")
    await I.pressKey("ArrowDown")
    await I.seeNodeIsFocused("src")
  })

  test("keeps the focused file tabbable across views", async ({ page }) => {
    await I.clickNode("package.json")
    await switchView(page, "List")
    await I.pressKey("Tab")
    await I.seeNodeIsFocused("package.json")
    await switchView(page, "Tree")
    await focusButton(page, "List")
    await I.pressKey("Tab")
    await I.seeNodeIsFocused("package.json")
  })
})
