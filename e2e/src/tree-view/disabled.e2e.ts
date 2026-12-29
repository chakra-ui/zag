import { TreeViewModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

let I: TreeViewModel

test.describe("tree view / disabled", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/disabled")
  })

  test("arrow keys skip disabled nodes", async () => {
    await I.focusNode("src")

    await I.pressKey("ArrowDown")
    await I.seeNodeIsFocused("package.json")

    await I.pressKey("ArrowUp")
    await I.seeNodeIsFocused("src")
  })

  test("typeahead skips disabled nodes", async () => {
    await I.focusNode("src")

    await I.type("d")
    await I.seeNodeIsFocused("docs")
  })

  test("clicking a disabled file doesn't select it", async ({ ui }) => {
    await I.clickNode("package.json")
    await I.clickNode("debug.log", { force: true })

    await ui.see('["package.json"]')
  })

  test("clicking a disabled folder doesn't open it", async () => {
    await I.clickNode("dist", { force: true })
    await I.dontSeeNodeIsExpanded("dist")

    // An enabled folder still opens
    await I.clickNode("src")
    await I.seeNodeIsExpanded("src")
    await I.dontSeeNodeIsExpanded("dist")
  })

  // A disabled row has no `aria-selected`, so these read the selection the page prints

  test("Ctrl + A leaves disabled nodes out", async ({ ui }) => {
    await I.focusNode("src")
    await I.pressKey("ControlOrMeta+a")

    await ui.see('["src","src/app.tsx","src/index.ts","package.json","docs","docs/guide.md"]')
  })

  test("Shift + Click leaves out the disabled nodes in between", async ({ ui }) => {
    await I.clickNode("src")
    await I.pressKey("Enter")
    await I.dontSeeNodeIsExpanded("src")

    await I.clickNode("package.json", { modifiers: ["Shift"] })
    await ui.see('["src","package.json"]')
  })

  test("Shift + End and Shift + Home leave disabled nodes out", async ({ ui }) => {
    await I.clickNode("package.json")
    await I.pressKey("Shift+Home")
    await ui.see('["src","package.json"]')

    await I.focusNode("src")
    await I.pressKey("Shift+End")
    await ui.see('["src","package.json","docs"]')
  })
})
