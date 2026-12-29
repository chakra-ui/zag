import { TreeViewModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

let I: TreeViewModel

test.describe("tree view / right-to-left", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/basic")
  })

  test("Arrow Left opens a folder and Arrow Right closes it", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await I.focusNode("src")

    await I.pressKey("ArrowLeft")
    await I.seeNodeIsExpanded("src")

    await I.pressKey("ArrowRight")
    await I.dontSeeNodeIsExpanded("src")
  })

  test("Arrow Right on a file moves to its folder", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await I.clickNode("src")
    await I.focusNode("app.tsx")

    await I.pressKey("ArrowRight")
    await I.seeNodeIsFocused("src")
  })
})
