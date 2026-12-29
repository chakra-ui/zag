import { TreeViewModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

let I: TreeViewModel

test.describe("tree view / keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/basic")
  })

  test("Arrow Down should move focus down", async () => {
    await I.focusNode("node_modules")

    await I.pressKey("ArrowDown")
    await I.seeNodeIsFocused("src")

    await I.pressKey("ArrowDown")
    await I.seeNodeIsFocused("panda.config.ts")
  })

  test("Arrow Up should move focus up", async () => {
    await I.focusNode("README.md")

    await I.pressKey("ArrowUp")
    await I.seeNodeIsFocused("renovate.json")

    await I.pressKey("ArrowUp")
    await I.seeNodeIsFocused("package.json")
  })

  test("Home: should move focus to first tree item", async () => {
    await I.focusNode("README.md")
    await I.pressKey("Home")
    await I.seeNodeIsFocused("node_modules")
  })

  test("End: should move focus to last tree item", async () => {
    await I.focusNode("node_modules")
    await I.pressKey("End")
    await I.seeNodeIsFocused("README.md")
  })

  test("Branch: Arrow Right expands, Arrow Down navigates to child", async () => {
    await I.focusNode("node_modules")

    await I.pressKey("ArrowRight")
    await I.seeNodeIsExpanded("node_modules")
    await I.seeNodeIsFocused("node_modules")

    await I.pressKey("ArrowDown")
    await I.seeNodeIsFocused("zag-js")
  })

  test("Branch: Arrow Left", async () => {
    await I.focusNode("node_modules")

    await I.pressKey("ArrowRight")
    await I.pressKey("ArrowDown")
    await I.pressKey("ArrowLeft")
    await I.seeNodeIsFocused("node_modules")

    await I.pressKey("ArrowLeft")
    await I.dontSeeNodeIsExpanded("node_modules")
  })

  // TODO: This works in the browser but not in playwright
  test.skip("typeahead should move focus to matching item", async ({ page }) => {
    await I.focusNode("node_modules")

    await page.keyboard.down("p")
    await I.seeNodeIsFocused("panda.config.ts")

    // should search expanded nodes
    await I.clickNode("node_modules")
    await page.waitForTimeout(20)
    await page.keyboard.down("z")

    await I.seeNodeIsFocused("zag-js")
  })

  test("typeahead: lowercase a should move focus to matching item", async () => {
    await I.clickNode("src")
    await I.focusNode("index.ts")

    await I.type("a")
    await I.seeNodeIsFocused("app.tsx")
  })

  test("typeahead: should match a prefix containing lowercase a", async () => {
    await I.focusNode("node_modules")

    await I.type("pac")
    await I.seeNodeIsFocused("package.json")
  })

  test("typeahead: Space selects the item found by typing once the search has ended", async ({ ui }) => {
    await I.clickNode("panda.config.ts")

    await I.type("r")
    await I.seeNodeIsFocused("renovate.json")

    await ui.wait(500)
    await I.pressKey("Space")
    await I.seeNodeIsSelected("renovate.json")
  })

  test("typeahead: Space typed during a search doesn't select the node or scroll the page", async ({ ui }) => {
    await ui.resizeWindow({ width: 1000, height: 300 })
    await I.focusNode("node_modules")
    await ui.wait(500)
    await ui.watchScroll()

    await I.type("nod ")
    await ui.dontSeeScroll()
    await I.seeNodeIsFocused("node_modules")
    await I.dontSeeNodeIsSelected("node_modules")
  })

  test("typeahead: does nothing when turned off", async ({ controls }) => {
    await controls.bool("typeahead", false)
    await I.focusNode("node_modules")

    await I.type("pac")
    await I.seeNodeIsFocused("node_modules")
  })
})
