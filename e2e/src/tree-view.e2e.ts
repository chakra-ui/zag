import { TreeViewModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"

// Scoped to `main`: the examples sidebar is itself a tree view
const treeView = (page: Page) => new TreeViewModel({ locator: page.locator("main") })

const clickNodeMenuTrigger = (page: Page, label: string) =>
  page.getByRole("row", { name: label }).locator("[data-menu-trigger]").click()

const seeMenu = (page: Page) => expect(page.locator("[data-menu-content]")).toBeVisible()

/** The list view example's Tree / List toggle */
const switchView = (page: Page, view: "Tree" | "List") => page.getByRole("button", { name: view, exact: true }).click()

const focusButton = (page: Page, name: string) => page.getByRole("button", { name }).first().focus()

/** The selected nodes are exactly these, including any hidden inside a collapsed branch */
const seeSelectedNodes = (labels: string[]) => expect.poll(() => I.grabSelectedNodes()).toEqual(labels)

/** Selects `app.tsx`, then collapses `src` around it, which leaves focus on `src` */
async function hideSelectedNode() {
  await I.clickNode("src")
  await I.clickNode("app.tsx")
  await I.pressKey("ArrowLeft", 2)
  await I.dontSeeNodeIsExpanded("src")
  await I.seeNodeIsFocused("src")
}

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

test.describe("tree view / multiple selection", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = treeView(page)
    await page.goto("/tree-view/basic")
    await controls.select("selectionMode", "multiple")
  })

  test("Ctrl + Click should toggle selection", async () => {
    await I.clickNode("panda.config.ts", { modifiers: ["Meta"] })
    await I.clickNode("package.json", { modifiers: ["Meta"] })
    await I.clickNode("src", { modifiers: ["Meta"] })
    await I.seeNodeIsSelected("panda.config.ts")
    await I.seeNodeIsSelected("package.json")
    await I.seeNodeIsSelected("src")
  })

  test("Click should replace the selection", async () => {
    await I.clickNode("panda.config.ts")
    await I.clickNode("package.json", { modifiers: ["ControlOrMeta"] })

    await I.clickNode("README.md")
    await I.seeNodeIsSelected("README.md")
    await I.dontSeeNodeIsSelected("panda.config.ts")
    await I.dontSeeNodeIsSelected("package.json")
  })

  test("Space should toggle the focused node", async () => {
    await I.clickNode("panda.config.ts")
    await I.focusNode("package.json")
    await I.pressKey(" ")
    await I.seeNodeIsSelected("panda.config.ts")
    await I.seeNodeIsSelected("package.json")

    await I.pressKey(" ")
    await I.dontSeeNodeIsSelected("package.json")
    await I.seeNodeIsSelected("panda.config.ts")
  })

  test("Enter should replace the selection", async () => {
    await I.clickNode("panda.config.ts")
    await I.focusNode("package.json")
    await I.pressKey("Enter")
    await I.seeNodeIsSelected("package.json")
    await I.dontSeeNodeIsSelected("panda.config.ts")
  })

  test("Ctrl + A should select all visible nodes", async () => {
    await I.focusNode("node_modules")
    await I.pressKey("ControlOrMeta+a")
    await I.seeNodeIsSelected("node_modules")
    await I.seeNodeIsSelected("src")
    await I.seeNodeIsSelected("panda.config.ts")
    await I.seeNodeIsSelected("package.json")
    await I.seeNodeIsSelected("renovate.json")
    await I.seeNodeIsSelected("README.md")

    await I.clickNode("src")
    await I.pressKey("ControlOrMeta+a")
    await I.seeNodeIsSelected("node_modules")
    await I.seeNodeIsSelected("src")
    await I.seeNodeIsSelected("panda.config.ts")
    await I.seeNodeIsSelected("package.json")
    await I.seeNodeIsSelected("renovate.json")
    await I.seeNodeIsSelected("README.md")
    await I.seeNodeIsSelected("app.tsx")
    await I.seeNodeIsSelected("index.ts")
  })

  test("Shift + Click should extend selection from anchor node to clicked node", async () => {
    await I.clickNode("src")
    await I.clickNode("package.json", { modifiers: ["Shift"] })

    await I.seeNodeIsSelected("src")
    await I.seeNodeIsSelected("app.tsx")
    await I.seeNodeIsSelected("index.ts")
    await I.seeNodeIsSelected("panda.config.ts")
    await I.seeNodeIsSelected("package.json")
  })

  test("Shift + Click should extend selection without anchor node", async () => {
    await I.clickNode("panda.config.ts", { modifiers: ["Shift"] })
    await I.seeNodeIsSelected("node_modules")
    await I.seeNodeIsSelected("src")
    await I.seeNodeIsSelected("panda.config.ts")
  })

  test("Shift + Click on the anchor should select only that node", async () => {
    await I.clickNode("package.json")
    await I.clickNode("package.json", { modifiers: ["Shift"] })
    await seeSelectedNodes(["package.json"])
  })

  test("Shift + Click with a hidden anchor should start at its visible parent", async () => {
    await hideSelectedNode()
    await I.clickNode("package.json", { modifiers: ["Shift"] })
    await seeSelectedNodes(["src", "panda.config.ts", "package.json"])
  })

  test("Shift + Home should stop at the visible parent of a hidden anchor", async () => {
    await hideSelectedNode()
    await I.pressKey("Shift+Home")
    await I.seeNodeIsFocused("node_modules")
    await seeSelectedNodes(["node_modules", "src"])
  })

  test("Shift + End should start at the visible parent of a hidden anchor", async () => {
    await hideSelectedNode()
    await I.pressKey("Shift+End")
    await I.seeNodeIsFocused("README.md")
    await seeSelectedNodes(["src", "panda.config.ts", "package.json", "renovate.json", "README.md"])
  })

  test("Shift + Arrow Down should start at the visible parent of a hidden anchor", async () => {
    await hideSelectedNode()
    await I.pressKey("Shift+ArrowDown")
    await I.seeNodeIsFocused("panda.config.ts")
    await seeSelectedNodes(["src", "panda.config.ts"])
  })

  test("Shift + Arrow Up should start at the visible parent of a hidden anchor", async () => {
    await hideSelectedNode()
    await I.pressKey("Shift+ArrowUp")
    await I.seeNodeIsFocused("node_modules")
    await seeSelectedNodes(["node_modules", "src"])
  })

  test("Shift + Arrow Up onto a collapsed branch should replace the node selected inside it", async () => {
    await hideSelectedNode()
    await I.pressKey("ArrowDown")
    await I.pressKey("Shift+ArrowUp")
    await I.seeNodeIsFocused("src")
    await seeSelectedNodes(["src"])
  })

  test("Shift + Arrow Down should extend selection down", async () => {
    await I.focusNode("node_modules")
    await I.pressKey("Shift+ArrowDown", 2)
    await I.seeNodeIsSelected("src")
    await I.seeNodeIsSelected("panda.config.ts")
  })

  test("Shift + Arrow Up should extend selection up", async () => {
    await I.focusNode("README.md")
    await I.pressKey("Shift+ArrowUp", 2)
    await I.seeNodeIsSelected("package.json")
    await I.seeNodeIsSelected("renovate.json")
  })

  test("Shift + Arrow Up + Arrow Down should modify", async () => {
    await I.focusNode("node_modules")

    await I.pressKey("Shift+ArrowDown", 3)
    await I.seeNodeIsSelected("src")
    await I.seeNodeIsSelected("panda.config.ts")
    await I.seeNodeIsSelected("package.json")

    await I.pressKey("Shift+ArrowUp", 2)
    await I.seeNodeIsSelected("src")
  })

  test("Shift + Arrow Up + Arrow Down should modify and preserve anchor", async () => {
    await I.clickNode("panda.config.ts")

    await I.pressKey("Shift+ArrowDown", 2)
    await I.seeNodeIsSelected("panda.config.ts")
    await I.seeNodeIsSelected("package.json")
    await I.seeNodeIsSelected("renovate.json")

    await I.pressKey("Shift+ArrowUp", 3)
    await I.seeNodeIsSelected("panda.config.ts")
    await I.seeNodeIsSelected("src")
  })

  test("Asterisk key should select expand siblings", async () => {
    await I.focusNode("panda.config.ts")
    await I.pressKey("*")
    await I.seeNodeIsExpanded("node_modules")
    await I.seeNodeIsExpanded("src")
  })
})

test.describe("tree view / expand all + collapse all", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/basic")
  })

  test("expand all button", async ({ ui }) => {
    await ui.clickButton("Expand all")
    await I.seeAllBranchesAreExpanded()

    await ui.clickButton("Collapse all")
    await I.seeAllBranchesAreCollapsed()
  })
})

test.describe("tree view / rename", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/rename")
  })

  test("F2 focuses the rename input with the node label", async () => {
    await I.clickNode("README.md")
    await I.pressKey("F2")
    await I.seeRenameInputIsFocused()
    await I.seeRenameInputValue("README.md")
  })

  test("typing a new name and pressing Enter renames the node", async () => {
    await I.clickNode("README.md")
    await I.pressKey("F2")
    await I.seeRenameInputIsFocused()
    await I.seeRenameInputValue("README.md")
    await I.type("CHANGELOG.md")
    await I.pressKey("Enter")
    await I.seeNode("CHANGELOG.md")
  })
})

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

test.describe("tree view / checkbox", () => {
  test.beforeEach(async ({ page }) => {
    I = treeView(page)
    await page.goto("/tree-view/checkbox")
  })

  test("each node checkbox is named by its node", async ({ page }) => {
    await expect(page.getByRole("checkbox", { name: "node_modules" })).toBeVisible()
    await expect(page.getByRole("checkbox", { name: "package.json" })).toBeVisible()
  })
})
