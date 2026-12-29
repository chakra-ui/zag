import { TreeViewModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

let I: TreeViewModel

test.describe("tree view / checkbox", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/checkbox")
  })

  test("each node checkbox is named by its node", async ({ page }) => {
    await expect(page.getByRole("checkbox", { name: "node_modules" })).toBeVisible()
    await expect(page.getByRole("checkbox", { name: "package.json" })).toBeVisible()
  })

  test("checking a folder checks everything in it", async ({ ui }) => {
    await ui.clickButton("Expand all")

    await I.clickNodeCheckbox("node_modules")
    await I.seeNodeIsChecked("node_modules")
    await I.seeNodeIsChecked("zag-js")
    await I.seeNodeIsChecked("@types")
    await I.seeNodeIsChecked("react-dom")
    await I.dontSeeNodeIsChecked("src")
  })

  test("a folder with some files checked is indeterminate", async ({ ui }) => {
    await ui.clickButton("Expand all")

    await I.clickNodeCheckbox("react-dom")
    await I.seeNodeIsIndeterminate("@types")
    await I.seeNodeIsIndeterminate("node_modules")

    await I.clickNodeCheckbox("react-dom")
    await I.dontSeeNodeIsIndeterminate("node_modules")
    await I.dontSeeNodeIsChecked("node_modules")
  })

  test("clicking a checkbox doesn't open the folder", async () => {
    await I.clickNodeCheckbox("src")

    await I.seeNodeIsIndeterminate("src")
    await I.dontSeeNodeIsExpanded("src")
  })

  test("Space checks the focused node", async () => {
    await I.focusNode("package.json")

    await I.pressKey("Space")
    await I.seeNodeIsChecked("package.json")

    await I.pressKey("Space")
    await I.dontSeeNodeIsChecked("package.json")
  })

  test("a disabled file keeps its state when its folder is checked and unchecked", async ({ ui }) => {
    await ui.clickButton("Expand all")

    await I.clickNodeCheckbox("src")
    await I.seeNodeIsChecked("app.tsx")
    await I.dontSeeNodeIsChecked("index.ts")
    await I.seeNodeIsIndeterminate("src")

    await I.clickNodeCheckbox("src")
    await I.dontSeeNodeIsChecked("app.tsx")
    await I.dontSeeNodeIsIndeterminate("src")
  })
})
