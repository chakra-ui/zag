import { TreeViewModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

let I: TreeViewModel

test.describe("tree view / links", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/links")
  })

  test("clicking a node opens its link", async ({ page }) => {
    await I.clickNode("LICENSE")

    await expect(page).toHaveURL(/#license$/)
  })

  test("Enter opens the focused node's link", async ({ page }) => {
    await I.focusNode("README.md")
    await I.pressKey("Enter")

    await expect(page).toHaveURL(/#readme$/)
  })

  test("clicking a disabled link doesn't open it", async ({ page }) => {
    await I.clickNode("CHANGELOG", { force: true })
    await I.clickNode("Examples")

    await I.seeNodeIsExpanded("Examples")
    await expect(page).toHaveURL(/\/tree-view\/links$/)
  })

  test("Enter doesn't open a disabled link", async ({ page }) => {
    await I.focusNode("CHANGELOG")
    await I.pressKey("Enter")
    await I.clickNode("Examples")

    await I.seeNodeIsExpanded("Examples")
    await expect(page).toHaveURL(/\/tree-view\/links$/)
  })
})
