import { DndModel, TreeViewModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DndModel
let tree: TreeViewModel

test.describe("dnd / tree", () => {
  test.beforeEach(async ({ page }) => {
    I = new DndModel({ page })
    tree = new TreeViewModel({ page })
    await page.goto("/dnd/tree-dnd")
  })

  test("arrow keys move between rows", async () => {
    await tree.focusNode("src")

    await I.pressKey("ArrowDown")
    await tree.seeNodeIsFocused("app.tsx")

    await I.pressKey("ArrowUp")
    await tree.seeNodeIsFocused("src")
  })

  test("tab leaves the tree instead of stopping on each handle", async () => {
    await tree.focusNode("app.tsx")

    await I.pressKey("Tab")

    await tree.dontSeeNodeIsFocused("index.ts")
    await I.dontSeeDragHandleIsFocused("app.tsx")
    await I.dontSeeDragHandleIsFocused("index.ts")
  })

  test("arrow right reaches the handle of a file and an open folder", async () => {
    await tree.focusNode("app.tsx")
    await I.pressKey("ArrowRight")
    await I.seeDragHandleIsFocused("app.tsx")

    await tree.focusNode("src")
    await I.pressKey("ArrowRight")
    await I.seeDragHandleIsFocused("src")
  })

  test("keyboard drop moves the row and keeps it focused", async () => {
    await tree.focusNode("README.md")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")

    await I.pressKey("Tab")
    await I.pressKey("Tab")
    await I.seeDropTargetIsOver("app.tsx", "before")

    await I.pressKey("Enter")

    await tree.seeNodes([
      "src",
      "README.md",
      "app.tsx",
      "index.ts",
      "components",
      "public",
      "favicon.ico",
      "logo.svg",
      "package.json",
      "tsconfig.json",
    ])
    await tree.seeNodeLevel("README.md", 2)
    await tree.seeNodeIsFocused("README.md")
  })

  test("keyboard drag skips files in a closed folder", async () => {
    await tree.focusNode("index.ts")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")

    await I.pressKey("Tab")
    await I.pressKey("Tab")
    await I.pressKey("Tab")
    await I.seeDropTargetIsOver("components", "before")

    await I.pressKey("Tab")
    await I.seeDropTargetIsOver("public", "before")
  })

  test("dropping on a closed folder opens it with the row inside", async () => {
    await I.dragItemTo("README.md", "components", { placement: "on" })

    await tree.seeNodeIsExpanded("components")
    await tree.seeNodes([
      "src",
      "app.tsx",
      "index.ts",
      "components",
      "README.md",
      "button.tsx",
      "input.tsx",
      "public",
      "favicon.ico",
      "logo.svg",
      "package.json",
      "tsconfig.json",
    ])
    await tree.seeNodeLevel("README.md", 3)
  })

  test("dropping right below an open folder puts the row first inside it", async () => {
    await I.dragItemTo("README.md", "public", { placement: "after" })

    await tree.seeNodes([
      "src",
      "app.tsx",
      "index.ts",
      "components",
      "public",
      "README.md",
      "favicon.ico",
      "logo.svg",
      "package.json",
      "tsconfig.json",
    ])
    await tree.seeNodeLevel("README.md", 2)
  })

  test("dragging down out of an open folder drops before the next row", async () => {
    await I.dragItemTo("app.tsx", "package.json", { placement: "before", steps: 40 })

    await tree.seeNodes([
      "src",
      "index.ts",
      "components",
      "public",
      "favicon.ico",
      "logo.svg",
      "app.tsx",
      "package.json",
      "tsconfig.json",
      "README.md",
    ])
    await tree.seeNodeLevel("app.tsx", 1)
  })

  test("dragging up into an open folder drops after its last file", async () => {
    await I.dragItemTo("tsconfig.json", "logo.svg", { placement: "after", steps: 40 })

    await tree.seeNodes([
      "src",
      "app.tsx",
      "index.ts",
      "components",
      "public",
      "favicon.ico",
      "logo.svg",
      "tsconfig.json",
      "package.json",
      "README.md",
    ])
    await tree.seeNodeLevel("tsconfig.json", 2)
  })

  test("dropping on a file places the row next to it, not inside", async () => {
    await I.dragItemTo("README.md", "app.tsx", { placement: "on" })

    await tree.seeNodeLevel("README.md", 2)
    await tree.seeNodeLevel("app.tsx", 2)
  })

  test("a folder can't be dropped into itself", async () => {
    await I.dragItemTo("src", "components", { placement: "on" })

    await I.dontSeeIsDragging()
    await tree.seeNodeLevel("src", 1)
    await tree.seeNodeLevel("components", 2)
  })

  test("an emptied folder still takes files", async () => {
    await I.dragItemTo("favicon.ico", "package.json", { placement: "after" })
    await tree.seeNodeLevel("favicon.ico", 1)

    await I.dragItemTo("logo.svg", "package.json", { placement: "after" })
    await tree.seeNodeLevel("logo.svg", 1)

    await tree.clickNode("public")
    await tree.dontSeeNodeIsExpanded("public")

    await I.dragItemTo("logo.svg", "public", { placement: "on" })

    await tree.seeNodeIsExpanded("public")
    await tree.seeNodeLevel("logo.svg", 2)
  })
})
