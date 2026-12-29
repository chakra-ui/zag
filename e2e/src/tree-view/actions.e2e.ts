import { TreeViewModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

const clickNodeMenuTrigger = (page: Page, label: string) =>
  page.getByRole("row", { name: label }).locator("[data-menu-trigger]").click()

const seeMenu = (page: Page) => expect(page.locator("[data-menu-content]")).toBeVisible()

let I: TreeViewModel

test.describe("tree view / actions", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/actions")
  })

  test("clicking a nested button should not toggle the branch", async ({ page }) => {
    await clickNodeMenuTrigger(page, "node_modules")
    await seeMenu(page)
    await I.dontSeeNodeIsExpanded("node_modules")
  })
})
